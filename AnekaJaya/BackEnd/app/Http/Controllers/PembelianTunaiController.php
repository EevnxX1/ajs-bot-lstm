<?php

namespace App\Http\Controllers;

use App\Models\Produk;
use Illuminate\Http\Request;
use App\Models\PembelianTunai;
use Illuminate\Support\Facades\DB;
use App\Models\PembelianTunaiContent;

class PembelianTunaiController extends Controller
{
    public function index()
    {
        return response()->json(PembelianTunai::with('items.produk')->orderByDesc('tanggal')->get());
    }

    public function last()
    {
        // ambil data terakhir pada tabel database
        $data = PembelianTunai::with('items.produk')->orderByDesc('tanggal')->latest()->first();

        $items = $data->items->map(function ($item) {
            $harga = $item->harga ?? 0;
            $diskon = $item->diskon ?? 0;
            $subtotal = ($harga - $diskon) * $item->qty;

            return [
                'nama_produk' => $item->produk->nama_produk,
                'satuan' => $item->produk->satuan,
                'qty' => $item->qty,
                'harga' => $harga,
                'diskon' => $diskon,
                'subtotal' => $subtotal,
            ];
        });

        return response()->json([
            'kode_pembelian' => $data->kode_pembelian,
            'tanggal' => $data->tanggal,
            'total_harga' => $data->total_harga,
            'total_bayar' => $data->total_bayar,
            'jam_bayar' => $data->created_at->format('H:i:s'),
            'items' => $items,
        ]);
    }
    public function show($kode)
    {
        $data = PembelianTunai::with('items.produk')->where('kode_pembelian', $kode)->first();

        if (! $data) {
            return response()->json(['message' => 'Data tidak ditemukan'], 404);
        }

        return response()->json($data);
    }

    public function store(Request $request)
    {
        $request->validate([
            'tanggal' => 'required|date',
            'total_bayar' => 'required',
            'items' => 'required|array|min:1',
            'items.*.kode_produk' => 'required|exists:produk,kode_produk',
            'items.*.harga' => 'required|integer|min:0',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.diskon' => 'nullable|integer|min:0',
        ]);

        $produkMap = [];
        $total = 0;

        // Validasi stok dan hitung total
        foreach ($request->items as $item) {
            $produk = Produk::where('kode_produk', $item['kode_produk'])->first();

            if (! $produk) {
                return response()->json([
                    'message' => "Produk dengan kode {$item['kode_produk']} tidak ditemukan"
                ], 404);
            }

            if ($produk->nama_produk != 'JASA SENAR') {
                if ($produk->stok < $item['qty']) {
                    return response()->json([
                        'message' => "Stok produk {$produk->nama_produk} tidak mencukupi"
                    ], 400);
                }
            }

            // $harga = $produk->harga_customer ?? 0;
            $harga = $item['harga'] ?? 0;
            $diskon = $item['diskon'] ?? 0;
            // $persentaseDiskon = $diskon / 100;
            $withDiskon = $harga - $diskon;
            $subtotal = $withDiskon * $item['qty'];
            $total += $subtotal ;

            $produkMap[$item['kode_produk']] = $produk;
        }

        DB::beginTransaction();

        // ubah $requrest->tanggal ke string datetime format
        $tanggalInput = \Carbon\Carbon::parse($request->tanggal)->format('Ymd');
        $angkaAcak = rand(1000000, 9999999);

        try {
            $kodePembelian = 'PT' . $tanggalInput . $angkaAcak;
            PembelianTunai::create([
                'kode_pembelian' => $kodePembelian,
                'tanggal' => $request->tanggal,
                'total_harga' => $total,
                'total_bayar' => $request->total_bayar,
            ]);

            foreach ($request->items as $index => $item) {
                $kodeContent = 'PTC' . $tanggalInput . $angkaAcak . $index;

                PembelianTunaiContent::create([
                    'kode_pembelian_content' => $kodeContent,
                    'kode_pembelian' => $kodePembelian,
                    'kode_produk' => $item['kode_produk'],
                    'harga' => $item['harga'] ?? 0,
                    'qty' => $item['qty'],
                    'diskon' => $item['diskon'] ?? 0,
                ]);

                if ($produkMap[$item['kode_produk']]->nama_produk != 'JASA SENAR') {
                    $produkMap[$item['kode_produk']]->decrement('stok', $item['qty']);
                }
                catatKartuStok($item['kode_produk'], $item['qty'], 'Stok keluar dari penjualan tunai', $kodePembelian);
            }

            DB::commit();

            return response()->json([
                'message' => 'Pembelian tunai berhasil disimpan dan stok diperbarui',
                'kode_pembelian' => $kodePembelian
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Gagal menyimpan transaksi',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $code)
    {
        $data = PembelianTunai::with('items.produk')->where('kode_pembelian', $code)->first();

        if (!$data) {
            return response()->json(['message' => 'Data Pembelian Tunai tidak ditemukan'], 404);
        }
        
        
        $request->validate([
            'tanggal' => 'required|date',
            'total_bayar' => 'required',
            'items' => 'required|array|min:1',
            'items.*.kode_produk' => 'required|exists:produk,kode_produk',
            'items.*.harga' => 'required|integer|min:0',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.diskon' => 'nullable|integer|min:0',
        ]);
        

        $produkMap = [];
        $total = 0;

        // Validasi stok dan hitung total
        foreach ($request->items as $item) {
            $produk = Produk::where('kode_produk', $item['kode_produk'])->first();

            if (! $produk) {
                return response()->json([
                    'message' => "Produk dengan kode {$item['kode_produk']} tidak ditemukan"
                ], 404);
            }

            // kembalikan dulu stok lama sebelum validasi
            $existingItem = $data->items->firstWhere('kode_produk', $item['kode_produk']);
            if ($existingItem) {
                $produk->increment('stok', $existingItem->qty);
            }

            if ($produk->stok < $item['qty']) {
                return response()->json([
                    'message' => "Stok produk {$produk->nama_produk} tidak mencukupi"
                ], 400);
            }

            $harga = $item['harga'] ?? 0;
            $diskon = $item['diskon'] ?? 0;
            $withDiskon = $harga - $diskon;
            $subtotal = $withDiskon * $item['qty'];
            $total += $subtotal;

            $produkMap[$item['kode_produk']] = $produk;
        }
        
        DB::beginTransaction();

        try {
            $data->update([
                'tanggal' => $request->tanggal,
                'total_harga' => $total,
                'total_bayar' => $request->total_bayar,
            ]);

            // 2. Hapus konten lama
            PembelianTunaiContent::where('kode_pembelian', $code)->delete();

            // 3. Buat prefix baru
            $tanggalInput = \Carbon\Carbon::parse($request->tanggal)->format('Ymd');
            $angkaAcak = rand(1000000, 9999999);
            $newCode = 'PTC' . $tanggalInput . $angkaAcak;

            foreach ($request->items as $index => $item) {
                // Gunakan format yang lebih unik agar tidak duplikat (Prefix + Index + Random)
                // Atau cukup Prefix + Index jika Anda yakin $code unik
                $finalContentCode = $newCode . $index; 

                PembelianTunaiContent::create([
                    'kode_pembelian_content' => $finalContentCode,
                    'kode_pembelian' => $code,
                    'kode_produk' => $item['kode_produk'],
                    'harga' => $item['harga'] ?? 0,
                    'qty' => $item['qty'],
                    'diskon' => $item['diskon'] ?? 0,
                ]);

                // 4. Kurangi stok baru
                $produk = $produkMap[$item['kode_produk']];
                $produk->decrement('stok', $item['qty']);
                
                catatKartuStok($item['kode_produk'], $item['qty'], 'Stok keluar (Update Penjualan)', $code);
            }

            DB::commit();
            return response()->json(['message' => 'Pembelian tunai berhasil diperbarui']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy($code)
    {
        $pembelian = PembelianTunai::where('kode_pembelian', $code)->first();

        if (! $pembelian) {
            return response()->json(['message' => 'Transaksi tidak ditemukan'], 404);
        }

        DB::beginTransaction();

        try {
            // Kembalikan Stok Produk
            foreach ($pembelian->items as $item) {
                Produk::where('kode_produk', $item->kode_produk)->increment('stok', $item->qty);
            }

            // Hapus content lama
            PembelianTunaiContent::where('kode_pembelian', $code)->delete();

            $pembelian->delete();

            DB::commit();

            return response()->json(['message' => 'Pembelian tunai berhasil dihapus']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Gagal menghapus data',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    public function histori(Request $request)
    {
        $query = PembelianTunai::with('items.produk')
            ->orderByDesc('tanggal');

        if ($request->has(['from', 'to'])) {
            $request->validate([
                'from' => 'required|date',
                'to' => 'required|date|after_or_equal:from',
            ]);
            $query->whereBetween('tanggal', [$request->from, $request->to]);
        }

        return response()->json($query->get());
    }

    public function invoice($kode)
    {
        $data = PembelianTunai::with('items.produk')->where('kode_pembelian', $kode)->first();

        if (! $data) {
            return response()->json(['message' => 'Transaksi tidak ditemukan'], 404);
        }

        $items = $data->items->map(function ($item) {
            $harga = $item->harga ?? 0;
            $diskon = $item->diskon ?? 0;
            $subtotal = ($harga - $diskon) * $item->qty;

            return [
                'kode_produk' => $item->produk->kode_produk,
                'nama_produk' => $item->produk->nama_produk,
                'satuan' => $item->produk->satuan,
                'qty' => $item->qty,
                'harga' => $harga,
                'diskon' => $diskon,
                'subtotal' => $subtotal,
            ];
        });

        return response()->json([
            'kode_pembelian' => $data->kode_pembelian,
            'tanggal' => $data->tanggal,
            'total_harga' => $data->total_harga,
            'total_bayar' => $data->total_bayar,
            'jam_bayar' => $data->created_at->format('H:i:s'),
            'items' => $items,
        ]);
    }
}

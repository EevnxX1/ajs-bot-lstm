<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\PembelianKredit;
use App\Models\PembelianKreditContent;
use App\Models\Customer;
use App\Models\Produk;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use App\Models\PembayaranHutangCustomer;

class PembelianKreditController extends Controller
{
    public function index()
    {
        return response()->json(PembelianKredit::with(['customer', 'items.produk'])->orderByDesc('tanggal')->get());
    }

    public function show($kode)
    {
        $data = PembelianKredit::with(['customer', 'items.produk'])->where('kode_pembelian', $kode)->first();

        if (! $data) {
            return response()->json(['message' => 'Data tidak ditemukan'], 404);
        }

        return response()->json($data);
    }

    public function store(Request $request)
    {
        $request->validate([
            'kode_customer' => 'required|exists:customer,kode_customer',
            'tanggal' => 'required|date',
            'termin' => 'required|integer|min:0',
            'items' => 'required|array|min:1',
            'items.*.kode_produk' => 'required|exists:produk,kode_produk',
            'items.*.qty' => 'required|integer|min:1',
        ]);

        $tanggalInput = \Carbon\Carbon::parse($request->tanggal)->format('Ymd');
        $angkaAcak = rand(100000, 999999);
        $kode = 'PK' . $tanggalInput . $angkaAcak;
        $tempo = Carbon::parse($request->tanggal)->addDays($request->termin);

        $total = 0;
        foreach ($request->items as $item) {
            $produk = Produk::where('kode_produk', $item['kode_produk'])->first();
            $total += $produk->harga_customer * $item['qty'];
        }

        PembelianKredit::create([
            'kode_pembelian' => $kode,
            'kode_customer' => $request->kode_customer,
            'tanggal' => $request->tanggal,
            'termin' => $request->termin,
            'tempo' => $tempo,
            'total_harga' => $total,
        ]);

        foreach ($request->items as $index => $item) {
            PembelianKreditContent::create([
                'kode_pembelian_content' => 'PKC' . $tanggalInput . $angkaAcak . $index,
                'kode_pembelian' => $kode,
                'kode_customer' => $request->kode_customer,
                'kode_produk' => $item['kode_produk'],
                'qty' => $item['qty'],
            ]);

            // Kurangi stok produk
            Produk::where('kode_produk', $item['kode_produk'])->decrement('stok', $item['qty']);

            catatKartuStok($item['kode_produk'], $item['qty'], 'Stok keluar dari penjualan kredit', $kode);
        }

        // Tambahkan saldo hutang customer
        Customer::where('kode_customer', $request->kode_customer)->increment('saldo_hutang', $total);

        return response()->json(['message' => 'Pembelian kredit berhasil disimpan dan stok diperbarui']);
    }

    public function update(Request $request, $code)
    {
        // 1. Cari data induk berdasarkan kode
        $pembelian = PembelianKredit::with('items')->where('kode_pembelian', $code)->first();

        if (!$pembelian) {
            return response()->json(['message' => 'Data tidak ditemukan'], 404);
        }

        
        $request->validate([
            'kode_customer' => 'required|exists:customer,kode_customer',
            'tanggal' => 'required|date',
            'termin' => 'required|integer|min:0',
            'items' => 'required|array|min:1',
            'items.*.kode_produk' => 'required|exists:produk,kode_produk',
            'items.*.qty' => 'required|integer|min:1',
        ]);
        // dd($request->all());

        DB::beginTransaction();

        try {
            // --- TAHAP 1: KEMBALIKAN STOK DAN SALDO HUTANG LAMA ---
            
            // Kembalikan Saldo Hutang Customer Lama
            Customer::where('kode_customer', $pembelian->kode_customer)
                ->decrement('saldo_hutang', $pembelian->total_harga);

            // Kembalikan Stok Produk dari item-item lama
            foreach ($pembelian->items as $oldItem) {
                Produk::where('kode_produk', $oldItem->kode_produk)->increment('stok', $oldItem->qty);
            }

            // Hapus content lama
            PembelianKreditContent::where('kode_pembelian', $code)->delete();

            // pada pembayaran hutang customer, jika ada pembayaran terkait pembelian ini, edit bagian kode customer
            PembayaranHutangCustomer::where('kode_pembelian', $code)->update(['kode_customer' => $request->kode_customer]);

            // --- TAHAP 2: PROSES DATA BARU ---

            $totalBaru = 0;
            $tempoBaru = Carbon::parse($request->tanggal)->addDays($request->termin);

            foreach ($request->items as $index => $item) {
                $produk = Produk::where('kode_produk', $item['kode_produk'])->first();
                
                // Cek apakah stok cukup (setelah dikembalikan stok lama tadi)
                if ($produk->stok < $item['qty']) {
                    throw new \Exception("Stok produk {$produk->nama_produk} tidak mencukupi.");
                }

                $subtotal = $produk->harga_customer * $item['qty'];
                $totalBaru += $subtotal;

                // buat prefix kode content
                $tanggalInput = \Carbon\Carbon::parse($request->tanggal)->format('Ymd');
                $angkaAcak = rand(100000, 999999);
                $newCode = 'PKC' . $tanggalInput . $angkaAcak;

                
                $finalContentCode = $newCode . $index;
                // Simpan Content Baru
                PembelianKreditContent::create([
                    'kode_pembelian_content' => $finalContentCode,
                    'kode_pembelian' => $code,
                    'kode_customer' => $request->kode_customer,
                    'kode_produk' => $item['kode_produk'],
                    'qty' => $item['qty'],
                ]);

                // Kurangi Stok Baru
                $produk->decrement('stok', $item['qty']);

                // Catat Kartu Stok
                catatKartuStok($item['kode_produk'], $item['qty'], 'Update Penjualan Kredit (Stok Keluar)', $code);
            }

            // --- TAHAP 3: UPDATE DATA INDUK & HUTANG BARU ---

            $pembelian->update([
                'kode_customer' => $request->kode_customer,
                'tanggal' => $request->tanggal,
                'termin' => $request->termin,
                'tempo' => $tempoBaru,
                'total_harga' => $totalBaru,
            ]);

            // Tambahkan Saldo Hutang ke Customer (bisa customer yang sama atau baru jika diubah)
            Customer::where('kode_customer', $request->kode_customer)->increment('saldo_hutang', $totalBaru);

            DB::commit();

            return response()->json(['message' => 'Pembelian kredit berhasil diperbarui']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Gagal memperbarui data',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function destroy($code)
    {
        $pembelian = PembelianKredit::where('kode_pembelian', $code)->first();

        if (! $pembelian) {
            return response()->json(['message' => 'Transaksi tidak ditemukan'], 404);
        }

        DB::beginTransaction();

        try {
            // Kembalikan Stok Produk
            foreach ($pembelian->items as $item) {
                Produk::where('kode_produk', $item->kode_produk)->increment('stok', $item->qty);
            }

            // Kurangi Saldo Hutang Customer
            Customer::where('kode_customer', $pembelian->kode_customer)->decrement('saldo_hutang', $pembelian->total_harga);

            // Hapus content lama
            PembelianKreditContent::where('kode_pembelian', $code)->delete();

            $pembelian->delete();

            DB::commit();

            return response()->json(['message' => 'Pembelian kredit berhasil dihapus']);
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
        $query = PembelianKredit::with(['items.produk', 'customer'])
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
        $data = PembelianKredit::with(['items.produk', 'customer'])->where('kode_pembelian', $kode)->first();

        if (! $data) {
            return response()->json(['message' => 'Transaksi tidak ditemukan'], 404);
        }

        $items = $data->items->map(function ($item) {
            $harga = $item->produk->harga_customer ?? 0;
            $subtotal = $harga * $item->qty;

            return [
                'kode_produk' => $item->produk->kode_produk,
                'nama_produk' => $item->produk->nama_produk,
                'satuan' => $item->produk->satuan,
                'qty' => $item->qty,
                'harga' => $harga,
                'subtotal' => $subtotal,
            ];
        });

        return response()->json([
            'kode_pembelian' => $data->kode_pembelian,
            'tanggal' => $data->tanggal,
            'termin' => $data->termin,
            'tempo' => $data->tempo,
            'customer' => [
                'nama' => $data->customer->nama_customer,
                'alamat' => $data->customer->alamat,
                'kontak' => $data->customer->nama_kontak,
            ],
            'total_harga' => $data->total_harga,
            'items' => $items,
            'jam_bayar' => $data->created_at->format('H:i:s'),
        ]);
    }
}

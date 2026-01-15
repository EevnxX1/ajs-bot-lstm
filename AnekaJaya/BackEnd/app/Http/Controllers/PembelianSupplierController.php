<?php

namespace App\Http\Controllers;

use App\Models\Produk;
use App\Models\Supplier;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Models\PembelianSupplier;
use App\Models\PembelianSupplierContent;

class PembelianSupplierController extends Controller
{
    public function index()
    {
        $data = PembelianSupplier::with(['supplier', 'items.produk'])->get();
        return response()->json($data);
    }

    public function show($kode)
    {
        $pembelian = PembelianSupplier::with(['supplier', 'items.produk'])->find($kode);

        if (! $pembelian) {
            return response()->json(['message' => 'Data tidak ditemukan'], 404);
        }

        return response()->json($pembelian);
    }

    public function store(Request $request)
    {
        $request->validate([
            'tanggal' => 'required|date',
            'termin' => 'nullable',
            'tempo' => 'nullable',
            'kode_supplier' => 'required|exists:supplier,kode_supplier',
            'items' => 'required|array|min:1',
            'items.*.kode_produk' => 'required|exists:produk,kode_produk',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.harga_customer' => 'required|numeric|min:0',
            'items.*.harga_supplier' => 'required|numeric|min:0',
        ]);

        // // Tambahkan baris ini untuk melihat data yang diterima
        // dd($request->all());
        $kode = 'PB' . now()->format('YmdHis');
        $total = collect($request->items)->sum(fn($i) => $i['qty'] * $i['harga_supplier']);

        $pembelian = PembelianSupplier::create([
            'kode_pembelian' => $kode,
            'tanggal' => $request->tanggal,
            'termin' => $request->termin,
            'tempo' => $request->tempo,
            'kode_supplier' => $request->kode_supplier,
            'total_harga' => $total,
        ]);
        // ⬇️ Tambah saldo hutang jika pembelian kredit
        if ($request->termin || $request->tempo) {
            Supplier::where('kode_supplier', $request->kode_supplier)
                ->increment('saldo_hutang', $total);
        }
        foreach ($request->items as $index => $item) {
            PembelianSupplierContent::create([
                'kode_pembelian_content' => 'PBC' . now()->format('YmdHis') . $index,
                'kode_pembelian' => $kode,
                'kode_supplier' => $request->kode_supplier,
                'kode_produk' => $item['kode_produk'],
                'qty' => $item['qty'],
                'subtotal' => $item['qty'] * $item['harga_supplier'],
            ]);

            // ⬆️ Update stok
            Produk::where('kode_produk', $item['kode_produk'])
                ->increment('stok', $item['qty']);

                catatKartuStok($item['kode_produk'], $item['qty'], 'Stok masuk dari pembelian supplier', $kode);

            // ⬆️ Update harga supplier & customer
            Produk::where('kode_produk', $item['kode_produk'])->update([
                'harga_suplier' => $item['harga_supplier'],
                'harga_customer' => $item['harga_customer']
            ]);
        }
        return response()->json(['message' => 'Pembelian supplier berhasil disimpan dan stok diperbarui']);
    }

    public function update(Request $request, $kode)
    {
        $pembelian = PembelianSupplier::with('items')->where('kode_pembelian', $kode)->first();

        if (! $pembelian) {
            return response()->json(['message' => 'Data Pembelian Supplier tidak ditemukan'], 404);
        }

        $request->validate([
            'tanggal' => 'required|date',
            'termin' => 'nullable',
            'tempo' => 'nullable',
            'kode_supplier' => 'required|exists:supplier,kode_supplier',
            'items' => 'required|array|min:1',
            'items.*.kode_produk' => 'required|exists:produk,kode_produk',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.harga_customer' => 'required|numeric|min:0',
            'items.*.harga_supplier' => 'required|numeric|min:0',
        ]);

        // Revert stok berdasarkan item lama
        foreach ($pembelian->items as $itemLama) {
            Produk::where('kode_produk', $itemLama->kode_produk)
                ->decrement('stok', $itemLama->qty);
        }

        // Revert saldo hutang jika pembelian kredit
        if ($pembelian->termin || $pembelian->tempo) {
            Supplier::where('kode_supplier', $pembelian->kode_supplier)
                ->decrement('saldo_hutang', $pembelian->total_harga);
        }

        $total = collect($request->items)->sum(fn($i) => $i['qty'] * $i['harga_supplier']);

        $pembelian->update([
            'tanggal' => $request->tanggal,
            'termin' => $request->termin,
            'tempo' => $request->tempo,
            'kode_supplier' => $request->kode_supplier,
            'total_harga' => $total,
        ]);

        // ⬇️ Tambah saldo hutang jika pembelian kredit
        if ($request->termin || $request->tempo) {
            Supplier::where('kode_supplier', $request->kode_supplier)
                ->increment('saldo_hutang', $total);
        }

        $tanggalInput = \Carbon\Carbon::parse($request->tanggal)->format('Ymd');
        $angkaAcak = rand(100000, 999999);
        $newCode = 'PBC' . $tanggalInput . $angkaAcak;

        // Hapus item lama
        PembelianSupplierContent::where('kode_pembelian', $kode)->delete();

        foreach ($request->items as $index => $item) {
            $finalContentCode = $newCode . $index;
            PembelianSupplierContent::create(
                [
                    'kode_pembelian_content' => $finalContentCode,
                    'kode_pembelian' => $kode,
                    'kode_supplier' => $request->kode_supplier,
                    'kode_produk' => $item['kode_produk'],
                    'qty' => $item['qty'],
                    'subtotal' => $item['qty'] * $item['harga_supplier'],
                ]
            );

            // ⬆️ Update stok
            Produk::where('kode_produk', $item['kode_produk'])
                ->increment('stok', $item['qty']);

                catatKartuStok($item['kode_produk'], $item['qty'], 'Stok masuk dari pembelian supplier (update)', $kode);

            // ⬆️ Update harga supplier & customer
            Produk::where('kode_produk', $item['kode_produk'])->update([
                'harga_suplier' => $item['harga_supplier'],
                'harga_customer' => $item['harga_customer']
            ]);
        }
        return response()->json(['message' => 'Pembelian supplier berhasil diperbarui dan stok diperbarui']);
    }

    public function destroy($kode)
    {
        $pembelian = PembelianSupplier::where('kode_pembelian', $kode)->first();

        if (! $pembelian) {
            return response()->json(['message' => 'Data Pembelian Supplier tidak ditemukan'], 404);
        }

        // Revert stok berdasarkan item lama
        foreach ($pembelian->items as $itemLama) {
            Produk::where('kode_produk', $itemLama->kode_produk)
                ->decrement('stok', $itemLama->qty);
        }

        // Revert saldo hutang jika pembelian kredit
        if ($pembelian->termin || $pembelian->tempo) {
            Supplier::where('kode_supplier', $pembelian->kode_supplier)
                ->decrement('saldo_hutang', $pembelian->total_harga);
        }

        // Hapus item lama
        PembelianSupplierContent::where('kode_pembelian', $kode)->delete();

        $pembelian->delete();

        return response()->json(['message' => 'Pembelian supplier berhasil dihapus']);
    }

    public function histori(Request $request)
    {
        $query = PembelianSupplier::with(['items.produk', 'supplier'])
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
        $data = PembelianSupplier::with(['items.produk', 'supplier'])->where('kode_pembelian', $kode)->first();

        if (! $data) {
            return response()->json(['message' => 'Transaksi tidak ditemukan'], 404);
        }

        $items = $data->items->map(function ($item) {
            $harga = $item->produk->harga_suplier ?? 0;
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
            'supplier' => [
                'nama' => $data->supplier->nama_supplier,
                'alamat' => $data->supplier->alamat,
                'kontak' => $data->supplier->nama_kontak,
            ],
            'total_harga' => $data->total_harga,
            'items' => $items,
            'jam_bayar' => $data->created_at->format('H:i:s'),
        ]);
    }
}

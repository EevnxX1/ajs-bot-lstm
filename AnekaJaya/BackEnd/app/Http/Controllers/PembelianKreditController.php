<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\PembelianKredit;
use App\Models\PembelianKreditContent;
use App\Models\Customer;
use App\Models\Produk;
use Carbon\Carbon;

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

        $kode = 'PK' . now()->format('YmdHis');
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
                'kode_pembelian_content' => 'PKC' . now()->format('YmdHis') . $index,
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
                'nama_produk' => $item->produk->nama_produk,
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

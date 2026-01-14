<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\PembayaranHutangCustomer;
use App\Models\Customer;

class PembayaranHutangCustomerController extends Controller
{
    public function index()
    {
        return response()->json(PembayaranHutangCustomer::orderByDesc('tanggal')->get());
    }

    public function show($kode)
    {
        $data = PembayaranHutangCustomer::where('kode_pembayaran', $kode)->first();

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
            'kode_pembelian' => 'required|exists:pembelian_kredit,kode_pembelian',
            'via' => 'required|string',
            'jumlah_bayar' => 'required|numeric|min:0',
            'bank' => 'nullable|string',
            'nomor_rekening' => 'nullable|string',
            'nomor_giro' => 'nullable|string',
            'giro_tempo' => 'nullable|date',
        ]);

        $kode = 'BYRC' . now()->format('YmdHis');

        PembayaranHutangCustomer::create([
            'kode_pembayaran' => $kode,
            'kode_customer' => $request->kode_customer,
            'tanggal' => $request->tanggal,
            'kode_pembelian' => $request->kode_pembelian,
            'via' => $request->via,
            'bank' => $request->bank,
            'nomor_rekening' => $request->nomor_rekening,
            'nomor_giro' => $request->nomor_giro,
            'giro_tempo' => $request->giro_tempo,
            'jumlah_bayar' => $request->jumlah_bayar,
        ]);

        // ⬇️ Kurangi saldo hutang customer
        Customer::where('kode_customer', $request->kode_customer)
            ->decrement('saldo_hutang', $request->jumlah_bayar);

        return response()->json(['message' => 'Pembayaran hutang customer berhasil disimpan dan saldo hutang dikurangi']);
    }

    public function edit($kode)
    {
        $pembayaran = PembayaranHutangCustomer::where('kode_pembayaran', $kode)->first();

        // API response
        return response()->json([
            'pembayaran' => $pembayaran
        ]);

        // Kalau pakai Blade view:
        // return view('pembayaran_customer.edit', compact('pembayaran'));
    }

    public function update(Request $request, $kode)
    {
        $request->validate([
            'tanggal' => 'required|date',
            'via' => 'required|string',
            'jumlah_bayar' => 'required|numeric|min:0',
            'bank' => 'nullable|string',
            'nomor_rekening' => 'nullable|string',
            'nomor_giro' => 'nullable|string',
            'giro_tempo' => 'nullable|date',
        ]);


        $pembayaran = PembayaranHutangCustomer::where('kode_pembayaran', $kode)->first();
        $customer = Customer::where('kode_customer', $pembayaran->kode_customer)->firstOrFail();

        // Kembalikan dulu saldo hutang dengan jumlah lama
        $customer->increment('saldo_hutang', $pembayaran->jumlah_bayar);

        // Update data pembayaran
        $pembayaran->update([
            'tanggal' => $request->tanggal,
            'via' => $request->via,
            'bank' => $request->bank,
            'nomor_rekening' => $request->nomor_rekening,
            'nomor_giro' => $request->nomor_giro,
            'giro_tempo' => $request->giro_tempo,
            'jumlah_bayar' => $request->jumlah_bayar,
        ]);

        // Kurangi saldo hutang dengan jumlah baru
        $customer->decrement('saldo_hutang', $request->jumlah_bayar);

        return response()->json(['message' => 'Pembayaran hutang customer berhasil diupdate dan saldo hutang dihitung ulang']);
    }


    public function destroy($kode)
    {
        $pembayaran = PembayaranHutangCustomer::where('kode_pembayaran', $kode)->first();

        // Tambahkan kembali saldo hutang customer
        Customer::where('kode_customer', $pembayaran->kode_customer)
            ->increment('saldo_hutang', $pembayaran->jumlah_bayar);

        $pembayaran->delete();

        return response()->json(['message' => 'Pembayaran hutang customer berhasil dihapus dan saldo hutang dikembalikan']);
    }
}

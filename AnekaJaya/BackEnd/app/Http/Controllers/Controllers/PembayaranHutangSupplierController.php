<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\PembayaranHutangSupplier;
use App\Models\Supplier;

class PembayaranHutangSupplierController extends Controller
{
    public function index()
    {
        return response()->json(PembayaranHutangSupplier::orderByDesc('tanggal')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'kode_supplier' => 'required|exists:supplier,kode_supplier',
            'tanggal' => 'required|date',
            'kode_pembelian' => 'required|exists:pembelian_supplier,kode_pembelian',
            'via' => 'required|string',
            'jumlah_bayar' => 'required|numeric|min:0',
            'bank' => 'nullable|string',
            'nomor_rekening' => 'nullable|string',
            'nomor_giro' => 'nullable|string',
            'giro_tempo' => 'nullable|date',
        ]);

        $kode = 'BYR' . now()->format('YmdHis');

        PembayaranHutangSupplier::create([
            'kode_pembayaran' => $kode,
            'kode_supplier' => $request->kode_supplier,
            'tanggal' => $request->tanggal,
            'kode_pembelian' => $request->kode_pembelian,
            'via' => $request->via,
            'bank' => $request->bank,
            'nomor_rekening' => $request->nomor_rekening,
            'nomor_giro' => $request->nomor_giro,
            'giro_tempo' => $request->giro_tempo,
            'jumlah_bayar' => $request->jumlah_bayar,
        ]);

        // ⬇️ Kurangi saldo hutang supplier
        Supplier::where('kode_supplier', $request->kode_supplier)
            ->decrement('saldo_hutang', $request->jumlah_bayar);

        return response()->json(['message' => 'Pembayaran hutang berhasil disimpan dan saldo hutang dikurangi']);
    }

    public function show($kode)
    {
        $data = PembayaranHutangSupplier::where('kode_pembayaran', $kode)->first();

        if (! $data) {
            return response()->json(['message' => 'Data tidak ditemukan'], 404);
        }

        return response()->json($data);
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Pengeluaran;

class PengeluaranController extends Controller
{
    public function index()
    {
        return response()->json(Pengeluaran::orderByDesc('tanggal')->get());
    }

    public function show($kode)
    {
        $data = Pengeluaran::where('kode_pengeluaran', $kode)->first();

        if (! $data) {
            return response()->json(['message' => 'Data tidak ditemukan'], 404);
        }

        return response()->json($data);
    }

    public function store(Request $request)
    {
        // dd($request->all());
        $request->validate([
            '*.tanggal' => 'required|date',
            '*.keterangan' => 'required|string',
            '*.sumber_dana' => 'required|in:kas,bank',
            '*.jumlah' => 'required|numeric|min:0',
        ]);


        foreach ($request->all() as $data) {
            $kode = 'OUT' . now()->format('YmdHis') . rand(1000, 9999);
            Pengeluaran::create([
                'kode_pengeluaran' => $kode,
                'tanggal' => $data['tanggal'],
                'keterangan' => $data['keterangan'],
                'sumber_dana' => $data['sumber_dana'],
                'jumlah' => $data['jumlah'],
            ]);
        }

        return response()->json(['message' => 'Pengeluaran berhasil disimpan']);
    }

    public function destroy($kode)
    {
        $data = Pengeluaran::where('kode_pengeluaran', $kode)->first();

        if (! $data) {
            return response()->json(['message' => 'Data tidak ditemukan'], 404);
        }

        $data->delete();

        return response()->json(['message' => 'Pengeluaran berhasil dihapus']);
    }
}


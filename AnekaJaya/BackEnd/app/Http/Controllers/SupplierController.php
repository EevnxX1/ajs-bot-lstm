<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Supplier;

class SupplierController extends Controller
{
    public function index()
    {
        return response()->json(Supplier::orderBy('nama_supplier')->get());
    }

    public function show($kode)
    {
        $supplier = Supplier::find($kode);

        if (! $supplier) {
            return response()->json(['message' => 'Supplier tidak ditemukan'], 404);
        }

        return response()->json($supplier);
    }

    public function showByKode($kode)
    {
        $supplier = Supplier::where('kode_supplier', $kode)->first();

        if (! $supplier) {
            return response()->json(['message' => 'Supplier tidak ditemukan'], 404);
        }

        return response()->json($supplier);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_supplier' => 'required|string|max:255',
            'alamat' => 'nullable|string',
            'kota' => 'nullable|string',
            'syarat_bayar' => 'nullable|string',
            'nomor_hp' => 'nullable|string',
            'nama_kontak' => 'nullable|string',
            'bank' => 'nullable|string',
            'nomor_rekening' => 'nullable|string',
            'saldo_hutang' => 'nullable',
        ]);

        $lastKode = Supplier::withTrashed()->count() + 1;
        $kode = 'SUP' . str_pad($lastKode, 3, '0', STR_PAD_LEFT);

        Supplier::create([
            'kode_supplier' => $kode,
            'nama_supplier' => $request->nama_supplier,
            'alamat' => $request->alamat,
            'kota' => $request->kota,
            'syarat_bayar' => $request->syarat_bayar,
            'nomor_hp' => $request->nomor_hp,
            'nama_kontak' => $request->nama_kontak,
            'bank' => $request->bank,
            'nomor_rekening' => $request->nomor_rekening,
            'saldo_hutang' => $request->saldo_hutang ?? 0,
        ]);

        return response()->json(['message' => 'Supplier berhasil ditambahkan']);
    }

    public function update(Request $request, $kode_supplier)
    {
        
            $supplier = Supplier::withTrashed()->where('kode_supplier', $kode_supplier)->first();
                
            if (! $supplier) {
                return response()->json(['message' => 'Supplier tidak ditemukan'], 404);
            }

            
            $request->validate([
            'nama_supplier' => 'required',
            'alamat' => 'required',
            'kota' => 'required',
            'syarat_bayar' => 'required',
            'nomor_hp' => 'required',
            'nama_kontak' => 'required',
            'bank' => 'required',
            'nomor_rekening' => 'required',
            'saldo_hutang' => 'required',
        ]);


        $supplier->update([
            'nama_supplier' => $request->nama_supplier,
            'alamat' => $request->alamat,
            'kota' => $request->kota,
            'syarat_bayar' => $request->syarat_bayar,
            'nomor_hp' => $request->nomor_hp,
            'nama_kontak' => $request->nama_kontak,
            'bank' => $request->bank,
            'nomor_rekening' => $request->nomor_rekening,
            'saldo_hutang' => $request->saldo_hutang ?? $supplier->saldo_hutang,
        ]);

        return response()->json(['message' => 'Supplier berhasil diupdate']);
    }


    public function destroy($kode)
    {
        $supplier = Supplier::find($kode);

        if (! $supplier) {
            return response()->json(['message' => 'Supplier tidak ditemukan'], 404);
        }

        $supplier->delete();

        return response()->json(['message' => 'Supplier berhasil dihapus']);
    }

    public function restore($kode)
    {
        $supplier = Supplier::withTrashed()->where('kode_supplier', $kode)->first();

        if (! $supplier || ! $supplier->trashed()) {
            return response()->json(['message' => 'Supplier tidak ditemukan atau belum dihapus'], 404);
        }

        $supplier->restore();

        return response()->json(['message' => 'Supplier berhasil dipulihkan']);
    }

    public function deleted()
    {
        return response()->json(Supplier::onlyTrashed()->get());
    }
}

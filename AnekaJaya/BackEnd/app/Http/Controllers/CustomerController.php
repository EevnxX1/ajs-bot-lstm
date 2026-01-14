<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Customer;

class CustomerController extends Controller
{
    public function index()
    {
        return response()->json(Customer::orderBy('nama_customer')->get());
    }

    public function show($kode)
    {
        $customer = Customer::find($kode);

        if (! $customer) {
            return response()->json(['message' => 'Customer tidak ditemukan'], 404);
        }

        return response()->json($customer);
    }
    public function getByKode($kode)
    {
        $customer = Customer::where('kode_customer', $kode)->first();

        if (! $customer) {
            return response()->json(['message' => 'Customer tidak ditemukan'], 404);
        }

        return response()->json($customer);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_customer' => 'required|string|max:255',
            'alamat' => 'required|string',
            'kota' => 'required|string',
            'syarat_bayar' => 'nullable|integer|min:0',
            'nomor_hp' => 'required|string',
            'nama_kontak' => 'required|string',
            'bank' => 'nullable|string',
            'nomor_rekening' => 'nullable|string',
            'saldo_hutang' => 'nullable',
        ]);

        $lastKode = Customer::withTrashed()->count() + 1;
        $kode = 'CST' . str_pad($lastKode, 3, '0', STR_PAD_LEFT);

        Customer::create([
            'kode_customer' => $kode,
            'nama_customer' => $request->nama_customer,
            'alamat' => $request->alamat,
            'kota' => $request->kota,
            'syarat_bayar' => $request->syarat_bayar,
            'nomor_hp' => $request->nomor_hp,
            'nama_kontak' => $request->nama_kontak,
            'bank' => $request->bank,
            'nomor_rekening' => $request->nomor_rekening,
            'saldo_hutang' => $request->saldo_hutang ?? 0,
        ]);

        return response()->json(['message' => 'Customer berhasil ditambahkan', 'kode_customer' => $kode]);
    }

    public function update(Request $request, $kode)
    {
        $customer = Customer::withTrashed()->where('kode_customer', $kode)->first();

        if (! $customer) {
            return response()->json(['message' => 'Customer tidak ditemukan'], 404);
        }

        $request->validate([
            'nama_customer' => 'required|string|max:255',
            'alamat' => 'required|string',
            'kota' => 'required|string',
            'syarat_bayar' => 'nullable|integer|min:0',
            'nomor_hp' => 'required|string',
            'nama_kontak' => 'required|string',
            'bank' => 'nullable|string',
            'nomor_rekening' => 'nullable|string',
            'saldo_hutang' => 'nullable|numeric|min:0',
        ]);

        $customer->update([
            'nama_customer' => $request->nama_customer,
            'alamat' => $request->alamat,
            'kota' => $request->kota,
            'syarat_bayar' => $request->syarat_bayar,
            'nomor_hp' => $request->nomor_hp,
            'nama_kontak' => $request->nama_kontak,
            'bank' => $request->bank,
            'nomor_rekening' => $request->nomor_rekening,
            'saldo_hutang' => $request->saldo_hutang ?? $customer->saldo_hutang,
        ]);

        return response()->json(['message' => 'Customer berhasil diupdate']);
    }

    public function destroy($kode)
    {
        $customer = Customer::find($kode);

        if (! $customer) {
            return response()->json(['message' => 'Customer tidak ditemukan'], 404);
        }

        $customer->delete();

        return response()->json(['message' => 'Customer berhasil dihapus']);
    }

    public function restore($kode)
    {
        $customer = Customer::withTrashed()->where('kode_customer', $kode)->first();

        if (! $customer || ! $customer->trashed()) {
            return response()->json(['message' => 'Customer tidak ditemukan atau belum dihapus'], 404);
        }

        $customer->restore();

        return response()->json(['message' => 'Customer berhasil dipulihkan']);
    }

    public function deleted()
    {
        return response()->json(Customer::onlyTrashed()->get());
    }
}


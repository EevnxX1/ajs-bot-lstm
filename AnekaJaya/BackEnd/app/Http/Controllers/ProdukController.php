<?php

namespace App\Http\Controllers;

use App\Models\Produk;
use App\Models\Kategori;
use App\Models\kartuStok;
use Illuminate\Support\Str;
use Illuminate\Http\Request;

class ProdukController extends Controller
{
    public function index()
    {
        $produk = Produk::with('kategori')->get();
        return response()->json($produk);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_produk' => 'required|string|max:255',
            'kode_kategori' => 'required|exists:kategori,kode_kategori',
            'satuan' => 'required|string',
            'stok' => 'required|integer',
            'harga_suplier' => 'required|numeric',
            'harga_customer' => 'required|numeric',
        ]);

        $kode = 'PRD' . str_pad(Produk::withTrashed()->count() + 1, 3, '0', STR_PAD_LEFT);

        Produk::create([
            'kode_produk' => $kode,
            'nama_produk' => $request->nama_produk,
            'kode_kategori' => $request->kode_kategori,
            'satuan' => $request->satuan,
            'stok' => $request->stok,
            'harga_suplier' => $request->harga_suplier,
            'harga_customer' => $request->harga_customer,
        ]);

        return response()->json(['message' => 'Produk berhasil ditambahkan']);
    }

    public function show($kode_produk)
    {
        $produk = Produk::with('kategori')->find($kode_produk);

        if (! $produk) {
            return response()->json(['message' => 'Produk tidak ditemukan'], 404);
        }

        return response()->json($produk);
    }

    public function update(Request $request, $kode_produk)
    {
        $request->validate([
            'nama_produk' => 'required|string|max:255',
            'kode_kategori' => 'required|exists:kategori,kode_kategori',
            'satuan' => 'required|string',
            'stok' => 'required|integer',
            'harga_suplier' => 'required|numeric',
            'harga_customer' => 'required|numeric',
        ]);

        $produk = Produk::find($kode_produk);

        if (! $produk) {
            return response()->json(['message' => 'Produk tidak ditemukan'], 404);
        }

        $produk->update($request->all());

        return response()->json(['message' => 'Produk berhasil diupdate']);
    }

    public function destroy($kode_produk)
    {
        $produk = Produk::find($kode_produk);

        if (! $produk) {
            return response()->json(['message' => 'Produk tidak ditemukan'], 404);
        }

        $produk->delete();

        return response()->json(['message' => 'Produk berhasil dihapus (soft delete)']);
    }

    public function restore($kode_produk)
    {
        $produk = Produk::withTrashed()->find($kode_produk);

        if (! $produk || ! $produk->trashed()) {
            return response()->json(['message' => 'Produk tidak ditemukan atau belum dihapus'], 404);
        }

        $produk->restore();

        return response()->json(['message' => 'Produk berhasil dipulihkan']);
    }

    public function deleted()
    {
        return response()->json(Produk::onlyTrashed()->get());
    }

    public function koreksiStok(Request $request)
    {
        $request->validate([
            'kode_produk' => 'required|exists:produk,kode_produk',
            'qty' => 'required|integer|min:1',
            'tipe' => 'required|in:lebih,kurang',
            'keterangan' => 'nullable|string',
            'refrensi' => 'nullable|string',
        ]);

        $produk = Produk::where('kode_produk', $request->kode_produk)->first();

        if ($request->tipe === 'lebih') {
            $produk->increment('stok', $request->qty);
        } else {
            if ($produk->stok < $request->qty) {
                return response()->json(['message' => 'Stok tidak mencukupi untuk dikurangi'], 400);
            }
            $produk->decrement('stok', $request->qty);
        }

        catatKartuStok($produk->kode_produk, $request->qty, $request->keterangan, $request->refrensi);

        return response()->json(['message' => 'Koreksi stok berhasil']);
    }

    public function mutasiStok($kode)
    {
        $data = kartuStok::where('kode_produk', $kode)->orderByDesc('created_at')->get();
        return response()->json($data);
    }
}

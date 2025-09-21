<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use App\Models\Kategori;

class KategoriController extends Controller
{
    public function index()
    {
        return response()->json(Kategori::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_kategori' => 'required|string|max:255',
        ]);

        $kode = 'KTG' . str_pad(Kategori::withTrashed()->count() + 1, 3, '0', STR_PAD_LEFT);

        Kategori::create([
            'kode_kategori' => $kode,
            'nama_kategori' => $request->nama_kategori,
        ]);

        return response()->json(['message' => 'Kategori berhasil ditambahkan']);
    }

    public function show($kode_kategori)
    {
        $kategori = Kategori::find($kode_kategori);

        if (! $kategori) {
            return response()->json(['message' => 'Kategori tidak ditemukan'], 404);
        }

        return response()->json($kategori);
    }

    public function update(Request $request, $kode_kategori)
    {
        $request->validate([
            'nama_kategori' => 'required|string|max:255',
        ]);

        $kategori = Kategori::find($kode_kategori);

        if (! $kategori) {
            return response()->json(['message' => 'Kategori tidak ditemukan'], 404);
        }

        $kategori->update([
            'nama_kategori' => $request->nama_kategori,
        ]);

        return response()->json(['message' => 'Kategori berhasil diupdate']);
    }

    public function destroy($kode_kategori)
    {
        $kategori = Kategori::find($kode_kategori);

        if (! $kategori) {
            return response()->json(['message' => 'Kategori tidak ditemukan'], 404);
        }

        $kategori->delete(); // Soft delete

        return response()->json(['message' => 'Kategori berhasil dihapus (soft delete)']);
    }

    public function restore($kode_kategori)
    {
        $kategori = Kategori::withTrashed()->find($kode_kategori);

        if (! $kategori || ! $kategori->trashed()) {
            return response()->json(['message' => 'Kategori tidak ditemukan atau belum dihapus'], 404);
        }

        $kategori->restore();

        return response()->json(['message' => 'Kategori berhasil dipulihkan']);
    }

    public function deleted()
    {
        return response()->json(Kategori::onlyTrashed()->get());
    }
}


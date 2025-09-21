<?php

use Illuminate\Support\Str;
use App\Models\kartuStok;

if (! function_exists('catatKartuStok')) {
    function catatKartuStok($kode_produk, $qty, $keterangan, $refrensi = null)
    {
        kartuStok::create([
            'kode_kartu' => 'KS' . now()->format('YmdHis') . Str::random(3),
            'kode_produk' => $kode_produk,
            'qty' => $qty,
            'keterangan' => $keterangan,
            'refrensi' => $refrensi,
        ]);
    }
}

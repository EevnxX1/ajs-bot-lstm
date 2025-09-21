<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class kartuStok extends Model
{
    use SoftDeletes;

    protected $table = 'kartu_stoks';

    protected $fillable = ['kode_kartu', 'kode_produk', 'qty', 'keterangan', 'refrensi'];

    public function produk()
    {
        return $this->belongsTo(Produk::class, 'kode_produk', 'kode_produk');
    }
}

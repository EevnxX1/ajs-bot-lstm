<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PembelianTunai extends Model
{
    use SoftDeletes;

    protected $table = 'pembelian_tunai';

    protected $fillable = ['kode_pembelian', 'tanggal', 'total_harga', 'total_bayar'];

    public function items()
    {
        return $this->hasMany(PembelianTunaiContent::class, 'kode_pembelian', 'kode_pembelian');
    }
}


<?php

namespace App\Models;
use App\Models\PembelianTunai;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PembelianTunaiContent extends Model
{
    use SoftDeletes;

    protected $table = 'pembelian_tunai_content';

    protected $fillable = [
        'kode_pembelian_content',
        'kode_pembelian',
        'kode_produk',
        'harga',
        'qty',
        'diskon',
    ];

    public function produk()
    {
        return $this->belongsTo(Produk::class, 'kode_produk', 'kode_produk');
    }

    public function pembelian()
    {
        return $this->belongsTo(PembelianTunai::class, 'kode_pembelian', 'kode_pembelian');
    }
}

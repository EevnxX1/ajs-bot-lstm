<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PembelianKreditContent extends Model
{
    use SoftDeletes;

    protected $table = 'pembelian_kredit_content';

    protected $fillable = [
        'kode_pembelian_content', 'kode_pembelian',
        'kode_customer', 'kode_produk', 'qty'
    ];

    public function pembelian()
    {
        return $this->belongsTo(PembelianKredit::class, 'kode_pembelian', 'kode_pembelian');
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class, 'kode_customer', 'kode_customer');
    }

    public function produk()
    {
        return $this->belongsTo(Produk::class, 'kode_produk', 'kode_produk');
    }
}


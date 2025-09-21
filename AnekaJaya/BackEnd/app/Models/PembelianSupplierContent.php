<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PembelianSupplierContent extends Model
{
    use SoftDeletes;

    protected $table = 'pembelian_supplier_content';

    protected $fillable = [
        'kode_pembelian_content', 'kode_pembelian',
        'kode_supplier', 'kode_produk', 'qty', 'subtotal'
    ];

    public function pembelian()
    {
        return $this->belongsTo(PembelianSupplier::class, 'kode_pembelian', 'kode_pembelian');
    }

    public function supplier()
    {
        return $this->belongsTo(Supplier::class, 'kode_supplier', 'kode_supplier');
    }

    public function produk()
    {
        return $this->belongsTo(Produk::class, 'kode_produk', 'kode_produk');
    }
}

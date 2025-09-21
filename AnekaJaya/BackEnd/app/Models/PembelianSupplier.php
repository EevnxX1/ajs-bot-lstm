<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PembelianSupplier extends Model
{
    use SoftDeletes;

    protected $table = 'pembelian_supplier';

    protected $fillable = [
        'tanggal', 'kode_pembelian', 'kode_supplier', 'termin',
        'tempo', 'total_harga'
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class, 'kode_supplier', 'kode_supplier');
    }

    public function items()
    {
        return $this->hasMany(PembelianSupplierContent::class, 'kode_pembelian', 'kode_pembelian');
    }
}

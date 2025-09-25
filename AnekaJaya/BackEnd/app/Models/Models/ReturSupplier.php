<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReturSupplier extends Model
{
    protected $table = 'retur_supplier';
    protected $fillable = ['kode_retur', 'tanggal', 'kode_supplier', 'catatan'];

    public function items()
    {
        return $this->hasMany(ReturSupplierContent::class, 'kode_retur', 'kode_retur');
    }

    public function supplier()
    {
        return $this->belongsTo(Supplier::class, 'kode_supplier', 'kode_supplier');
    }
}

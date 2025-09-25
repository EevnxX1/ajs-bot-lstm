<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReturCustomerContent extends Model
{
    protected $table = 'retur_customer_content';
    protected $fillable = ['kode_retur_content', 'kode_retur', 'kode_produk', 'qty', 'alasan'];

    public function produk()
    {
        return $this->belongsTo(Produk::class, 'kode_produk', 'kode_produk');
    }

    public function retur()
    {
        return $this->belongsTo(ReturCustomer::class, 'kode_retur', 'kode_retur');
    }
}


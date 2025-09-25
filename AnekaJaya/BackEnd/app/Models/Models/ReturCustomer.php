<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReturCustomer extends Model
{
    protected $table = 'retur_customer';
    protected $fillable = ['kode_retur', 'tanggal', 'kode_customer', 'catatan'];

    public function items()
    {
        return $this->hasMany(ReturCustomerContent::class, 'kode_retur', 'kode_retur');
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class, 'kode_customer', 'kode_customer');
    }
}


<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PembelianKredit extends Model
{
    use SoftDeletes;

    protected $table = 'pembelian_kredit';

    protected $fillable = [
        'kode_pembelian', 'kode_customer', 'tanggal',
        'termin', 'tempo', 'total_harga'
    ];

    public function customer()
    {
        return $this->belongsTo(Customer::class, 'kode_customer', 'kode_customer');
    }

    public function items()
    {
        return $this->hasMany(PembelianKreditContent::class, 'kode_pembelian', 'kode_pembelian');
    }
}


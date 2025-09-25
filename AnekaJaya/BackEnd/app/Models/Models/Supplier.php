<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Supplier extends Model
{
    use SoftDeletes;

    protected $table = 'supplier';

    protected $fillable = [
        'kode_supplier', 'nama_supplier', 'alamat', 'kota',
        'syarat_bayar', 'nomor_hp', 'nama_kontak', 'bank',
        'nomor_rekening', 'saldo_hutang'
    ];

    public function pembelian()
    {
        return $this->hasMany(PembelianSupplier::class, 'kode_supplier', 'kode_supplier');
    }

    public function pembayaran()
    {
        return $this->hasMany(PembayaranHutangSupplier::class, 'kode_supplier', 'kode_supplier');
    }
}


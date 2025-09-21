<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Customer extends Model
{
    use SoftDeletes;

    protected $table = 'customer';

    protected $fillable = [
        'kode_customer', 'nama_customer', 'alamat', 'kota',
        'syarat_bayar', 'nomor_hp', 'nama_kontak', 'bank',
        'nomor_rekening', 'saldo_hutang'
    ];

    public function pembelianKredit()
    {
        return $this->hasMany(PembelianKredit::class, 'kode_customer', 'kode_customer');
    }

    public function pembayaran()
    {
        return $this->hasMany(PembayaranHutangCustomer::class, 'kode_customer', 'kode_customer');
    }
}

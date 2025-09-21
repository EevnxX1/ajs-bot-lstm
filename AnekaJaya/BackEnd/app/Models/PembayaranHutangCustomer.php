<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PembayaranHutangCustomer extends Model
{
    use SoftDeletes;

    protected $table = 'pembayaran_hutang_customer';

    protected $fillable = [
        'kode_pembayaran', 'kode_customer', 'tanggal',
        'kode_pembelian', 'via', 'bank', 'nomor_rekening',
        'nomor_giro', 'giro_tempo', 'jumlah_bayar'
    ];

    public function customer()
    {
        return $this->belongsTo(Customer::class, 'kode_customer', 'kode_customer');
    }

    public function pembelian()
    {
        return $this->belongsTo(PembelianKredit::class, 'kode_pembelian', 'kode_pembelian');
    }
}


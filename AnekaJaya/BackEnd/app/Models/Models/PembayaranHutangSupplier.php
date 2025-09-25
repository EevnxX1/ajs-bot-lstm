<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PembayaranHutangSupplier extends Model
{
    use SoftDeletes;

    protected $table = 'pembayaran_hutang_supplier';

    protected $fillable = [
        'kode_pembayaran', 'kode_supplier', 'tanggal',
        'kode_pembelian', 'via', 'bank', 'nomor_rekening',
        'nomor_giro', 'giro_tempo', 'jumlah_bayar'
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class, 'kode_supplier', 'kode_supplier');
    }

    public function pembelian()
    {
        return $this->belongsTo(PembelianSupplier::class, 'kode_pembelian', 'kode_pembelian');
    }
}

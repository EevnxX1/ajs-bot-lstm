<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

class PembelianTunaiSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Bersihkan tabel master secara spesifik (Efek Fresh)
        Schema::disableForeignKeyConstraints();
        DB::table('pembelian_tunai')->truncate();
        Schema::enableForeignKeyConstraints();

        // 2. Loop untuk menyebar data selama 12 bulan ke belakang (365 hari)
        // Kita buat total 240 transaksi agar LSTM mendapat suplai data yang cukup
        for ($i = 1; $i <= 240; $i++) {
            // Acak hari dari 1 sampai 365 hari ke belakang
            $hariKeBelakang = rand(1, 365);
            $tanggalAcak = Carbon::now()->subDays($hariKeBelakang);
            
            $formattedDate = $tanggalAcak->format('Ymd');
            $randomDigits = str_pad(rand(0, 9999999), 7, '0', STR_PAD_LEFT);
            $kodePembelian = 'PT' . $formattedDate . $randomDigits;

            DB::table('pembelian_tunai')->insert([
                'kode_pembelian' => $kodePembelian,
                'tanggal'        => $tanggalAcak->format('Y-m-d'),
                'total_harga'    => 0, // Akan di-update otomatis oleh seeder content di bawah
                'total_bayar'    => 0, // Akan di-update otomatis oleh seeder content di bawah
                'deleted_at'     => null,
                'created_at'     => $tanggalAcak,
                'updated_at'     => $tanggalAcak,
            ]);
        }
    }
}
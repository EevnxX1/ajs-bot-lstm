<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PembayaranHutangCustomerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
{
    foreach (range(1, 10) as $i) {
        DB::table('pembayaran_hutang_customer')->insert([
            'kode_pembayaran' => 'BYRCUST' . str_pad($i, 3, '0', STR_PAD_LEFT),
            'kode_customer' => 'CUST' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
            'tanggal' => now()->subDays(rand(1, 30)),
            'kode_pembelian' => 'KRDT' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
            'via' => 'bank',
            'bank' => 'BCA',
            'nomor_rekening' => '1234567890',
            'nomor_giro' => 'GIRO' . rand(1000, 9999),
            'giro_tempo' => now()->addDays(rand(7, 30)),
            'jumlah_bayar' => rand(100000, 2000000),
            'created_at' => now(),
        ]);
    }
}

}

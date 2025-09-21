<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PembelianKreditContentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        foreach (range(1, 30) as $i) {
            DB::table('pembelian_kredit_content')->insert([
                'kode_pembelian_content' => 'KRDTCONT' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'kode_pembelian' => 'KRDT' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
                'kode_customer' => 'CUST' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
                'kode_produk' => 'PRD' . str_pad(rand(1, 20), 3, '0', STR_PAD_LEFT),
                'qty' => rand(1, 5),
                'created_at' => now(),
            ]);
        }
    }
}

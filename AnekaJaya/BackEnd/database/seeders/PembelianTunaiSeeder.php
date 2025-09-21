<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PembelianTunaiSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        foreach (range(1, 10) as $i) {
            DB::table('pembelian_tunai')->insert([
                'kode_pembelian' => 'TUN' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'tanggal' => now()->subDays(rand(1, 30)),
                'total_harga' => rand(500000, 3000000),
                'created_at' => now(),
            ]);
        }
    }
}

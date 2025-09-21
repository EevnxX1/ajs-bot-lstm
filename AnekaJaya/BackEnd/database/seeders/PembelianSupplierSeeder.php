<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PembelianSupplierSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        foreach (range(1, 10) as $i) {
            DB::table('pembelian_supplier')->insert([
                'tanggal' => now()->subDays(rand(1, 30)),
                'kode_pembelian' => 'SUPPL' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'kode_supplier' => 'SUP' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
                'termin' => rand(1, 3),
                'tempo' => now()->addDays(rand(7, 30)),
                'total_harga' => rand(500000, 3000000),
                'created_at' => now(),
            ]);
        }
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PembelianSupplierContentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        foreach (range(1, 30) as $i) {
            DB::table('pembelian_supplier_content')->insert([
                'kode_pembelian_content' => 'SUPCONT' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'kode_pembelian' => 'SUPPL' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
                'kode_supplier' => 'SUP' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
                'kode_produk' => 'PRD' . str_pad(rand(1, 20), 3, '0', STR_PAD_LEFT),
                'qty' => rand(1, 10),
                'subtotal' => rand(10000, 100000),
                'created_at' => now(),
            ]);
        }
    }
}

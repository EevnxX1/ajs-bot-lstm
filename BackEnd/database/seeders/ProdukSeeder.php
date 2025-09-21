<?php

namespace Database\Seeders;

use Faker\Factory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class ProdukSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        $faker = Factory::create();

        foreach (range(1, 20) as $i) {
            DB::table('produk')->insert([
                'kode_produk' => 'PRD' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'nama_produk' => ucfirst($faker->word()),
                'kode_kategori' => 'KTG' . str_pad(rand(1, 5), 3, '0', STR_PAD_LEFT),
                'satuan' => 'pcs',
                'stok' => rand(10, 100),
                'harga_suplier' => rand(100000, 500000),
                'harga_customer' => rand(150000, 600000),
                'created_at' => now(),
            ]);
        }
    }
}

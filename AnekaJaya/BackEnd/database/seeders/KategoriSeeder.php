<?php

namespace Database\Seeders;

use Faker\Factory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class KategoriSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
{
    $faker = Factory::create();

    foreach (range(1, 5) as $i) {
        DB::table('kategori')->insert([
            'kode_kategori' => 'KTG' . str_pad($i, 3, '0', STR_PAD_LEFT),
            'nama_kategori' => ucfirst($faker->word()),
            'created_at' => now(),
        ]);
    }
}

}

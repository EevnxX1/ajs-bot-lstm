<?php

namespace Database\Seeders;

use Faker\Factory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PengeluaranSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        $faker = Factory::create();

        foreach (range(1, 15) as $i) {
            DB::table('pengeluaran')->insert([
                'kode_pengeluaran' => 'EXP' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'tanggal' => now()->subDays(rand(1, 30)),
                'keterangan' => $faker->sentence(),
                'sumber_dana' => $faker->randomElement(['kas', 'bank']),
                'jumlah' => rand(50000, 1000000),
                'created_at' => now(),
            ]);
        }
    }
}

<?php

namespace Database\Seeders;

use Faker\Factory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PembayaranHutangSupplierSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        $faker = Factory::create();

        foreach (range(1, 10) as $i) {
            DB::table('pembayaran_hutang_supplier')->insert([
                'kode_pembayaran' => 'BYRSUP' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'kode_supplier' => 'SUP' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
                'tanggal' => now()->subDays(rand(1, 30)),
                'kode_pembelian' => 'SUPPL' . str_pad(rand(1, 10), 3, '0', STR_PAD_LEFT),
                'via' => $faker->randomElement(['kas', 'bank']),
                'bank' => $faker->randomElement(['BCA', 'Mandiri', 'BRI']),
                'nomor_rekening' => $faker->bankAccountNumber(),
                'nomor_giro' => 'GIRO' . rand(1000, 9999),
                'giro_tempo' => now()->addDays(rand(7, 30)),
                'jumlah_bayar' => rand(100000, 3000000),
                'created_at' => now(),
            ]);
        }
    }
}

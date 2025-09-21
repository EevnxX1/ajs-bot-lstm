<?php

namespace Database\Seeders;

use Faker\Factory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class CustomerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        $faker = Factory::create();

        foreach (range(1, 10) as $i) {
            DB::table('customer')->insert([
                'kode_customer' => 'CUST' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'nama_customer' => $faker->company(),
                'alamat' => $faker->address(),
                'kota' => $faker->city(),
                'syarat_bayar' => rand(7, 30),
                'nomor_hp' => $faker->phoneNumber(),
                'nama_kontak' => $faker->name(),
                'bank' => $faker->randomElement(['BCA', 'Mandiri', 'BRI']),
                'nomor_rekening' => $faker->bankAccountNumber(),
                'saldo_hutang' => rand(0, 5000000),
                'created_at' => now(),
            ]);
        }
    }
}

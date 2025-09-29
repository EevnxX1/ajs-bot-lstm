<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Support\Str;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        // User::factory()->create([
        //     'name' => 'Test User',
        //     'email' => 'test@example.com',
        // ]);
        $this->call([
            KategoriSeeder::class,
            // ProdukSeeder::class,
            CustomerSeeder::class,
            SupplierSeeder::class,
            // PembelianTunaiSeeder::class,
            // PembelianTunaiContentSeeder::class,
            // PembelianKreditSeeder::class,
            // PembelianKreditContentSeeder::class,
            // PembayaranHutangCustomerSeeder::class,
            // PembelianSupplierSeeder::class,
            // PembelianSupplierContentSeeder::class,
            // PembayaranHutangSupplierSeeder::class,
            PengeluaranSeeder::class,
            UsersSeeder::class,
        ]);
    }
}

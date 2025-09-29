<?php

namespace Database\Seeders;

use App\Models\Kategori;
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
        $kategori = [
            [
                'kode_kategori' => 'KTG00001',
                'nama_kategori' => 'SUPPORTER',
            ],
            [
                'kode_kategori' => 'KTG00002',
                'nama_kategori' => 'AKSESORIS TENIS',
            ],
            [
                'kode_kategori' => 'KTG00003',
                'nama_kategori' => 'BAJU + KAOS',
            ],
            [
                'kode_kategori' => 'KTG00004',
                'nama_kategori' => 'BARBEL',
            ],
            [
                'kode_kategori' => 'KTG00005',
                'nama_kategori' => 'BET + PEMUKUL',
            ],
            [
                'kode_kategori' => 'KTG00006',
                'nama_kategori' => 'AKSESORIS BELA DIRI',
            ],
            [
                'kode_kategori' => 'KTG00007',
                'nama_kategori' => 'BOLA',
            ],
            [
                'kode_kategori' => 'KTG00008',
                'nama_kategori' => 'CELANA',
            ],
            [
                'kode_kategori' => 'KTG00009',
                'nama_kategori' => 'ALAT MUSIK',
            ],
            [
                'kode_kategori' => 'KTG00010',
                'nama_kategori' => 'GRIP',
            ],
            [
                'kode_kategori' => 'KTG00011',
                'nama_kategori' => 'KAOS KAKI',
            ],
            [
                'kode_kategori' => 'KTG00012',
                'nama_kategori' => 'RENANG',
            ],
            [
                'kode_kategori' => 'KTG00013',
                'nama_kategori' => 'NET',
            ],
            [
                'kode_kategori' => 'KTG00014',
                'nama_kategori' => 'PIALA',
            ],
            [
                'kode_kategori' => 'KTG00015',
                'nama_kategori' => 'RAKET BADMINTON',
            ],
            [
                'kode_kategori' => 'KTG00016',
                'nama_kategori' => 'RAKET TENIS',
            ],
            [
                'kode_kategori' => 'KTG00017',
                'nama_kategori' => 'SENAR BADMINTON',
            ],
            [
                'kode_kategori' => 'KTG00018',
                'nama_kategori' => 'SENAR TENIS',
            ],
            [
                'kode_kategori' => 'KTG00019',
                'nama_kategori' => 'AKSESORIS SEPAK BOLA',
            ],
            [
                'kode_kategori' => 'KTG00020',
                'nama_kategori' => 'SEPATU + SANDAL',
            ],
            [
                'kode_kategori' => 'KTG00021',
                'nama_kategori' => 'SHUTTLECOCK',
            ],
            [
                'kode_kategori' => 'KTG00022',
                'nama_kategori' => 'TAS',
            ],
            [
                'kode_kategori' => 'KTG00099',
                'nama_kategori' => 'LAIN - LAIN',
            ],
            [
                'kode_kategori' => 'KTG00023',
                'nama_kategori' => 'KNEE',
            ],
            [
                'kode_kategori' => 'KTG00024',
                'nama_kategori' => 'DEKER',
            ],

        ];


        foreach ($kategori as $data) {
            Kategori::updateOrCreate(
                ['kode_kategori' => $data['kode_kategori']],
                $data
            );
        }
    }
}

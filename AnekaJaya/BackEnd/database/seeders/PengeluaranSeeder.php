<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

class PengeluaranSeeder extends Seeder
{
    public function run(): void
    {
        // optional: reset data
        Schema::disableForeignKeyConstraints();
        DB::table('pengeluaran')->truncate();
        Schema::enableForeignKeyConstraints();

        $start = Carbon::create(2024, 1, 1);
        $end   = Carbon::create(2026, 8, 31);

        $keteranganList = [
            'BAYAR LISTRIK',
            'BAYAR AIR',
            'BELI ATK',
            'BELI PLASTIK BUNGKUS',
            'BELI KOPI & SNACK',
            'BIAYA TRANSPORT',
            'SERVICE PERALATAN',
            'BELI KARDUS',
            'BAYAR INTERNET',
            'BIAYA KEBERSIHAN',
        ];

        $current = $start->copy();

        while ($current <= $end) {

            // jumlah data per bulan
            $jumlah = rand(10, 20);

            for ($i = 1; $i <= $jumlah; $i++) {

                $tanggal = $current->copy()->day(rand(1, $current->daysInMonth));

                $formattedDate = $tanggal->format('Ymd');
                $kode = 'PGL-' . $formattedDate . '-' . str_pad($i, 2, '0', STR_PAD_LEFT);

                DB::table('pengeluaran')->insert([
                    'kode_pengeluaran' => $kode,
                    'tanggal'          => $tanggal->format('Y-m-d'),
                    'keterangan'       => $keteranganList[array_rand($keteranganList)],
                    'sumber_dana'      => 'kas',
                    'jumlah'           => rand(5000, 150000),
                    'created_at'       => $tanggal,
                    'updated_at'       => $tanggal,
                ]);
            }

            $current->addMonth();
        }
    }
}
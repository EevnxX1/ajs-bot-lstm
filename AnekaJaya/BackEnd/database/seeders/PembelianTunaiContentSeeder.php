<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

class PembelianTunaiContentSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Ambil kode produk riil yang valid dari hasil SQL-mu tadi
        $daftarProduk = DB::table('produk')->pluck('kode_produk')->toArray();

        if (empty($daftarProduk)) {
            throw new \Exception("Tabel 'produk' kosong! Jalankan seeder produk terlebih dahulu.");
        }

        // 2. Bersihkan tabel detail secara spesifik (Efek Fresh)
        Schema::disableForeignKeyConstraints();
        DB::table('pembelian_tunai_content')->truncate();
        Schema::enableForeignKeyConstraints();

        // 3. Ambil semua nota master yang baru saja dibuat
        $allPembelian = DB::table('pembelian_tunai')->get();

        foreach ($allPembelian as $index => $pembelian) {
            // Dapatkan tanggal dari master agar sinkron
            $tanggalMaster = Carbon::parse($pembelian->created_at);
            $formattedDate = $tanggalMaster->format('Ymd');
            
            // Setiap 1 nota master kita isi dengan 1 sampai 3 item barang acak
            $jumlahItem = rand(1, 3);
            $totalHargaNota = 0;

            for ($j = 1; $j <= $jumlahItem; $j++) {
                $kodeProdukValid = $daftarProduk[array_rand($daftarProduk)];
                
                $hargaSatuan = rand(15000, 200000);
                $qty = rand(1, 5);
                $diskon = (rand(1, 10) > 8) ? 5000 : 0; // 20% peluang dapat diskon Rp 5.000
                
                $subTotal = ($hargaSatuan * $qty) - $diskon;
                $totalHargaNota += $subTotal;

                $randomDigits = str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
                $kodeContent = 'PTC' . $formattedDate . $randomDigits . $j;

                DB::table('pembelian_tunai_content')->insert([
                    'kode_pembelian_content' => $kodeContent,
                    'kode_pembelian'         => $pembelian->kode_pembelian,
                    'kode_produk'            => $kodeProdukValid,
                    'harga'                  => $hargaSatuan,
                    'qty'                    => $qty,
                    'diskon'                 => $diskon,
                    'deleted_at'             => null,
                    'created_at'             => $tanggalMaster,
                    'updated_at'             => $tanggalMaster,
                ]);
            }

            // 4. Update total_harga dan total_bayar di tabel master agar sinkron dan tidak bernilai 0
            DB::table('pembelian_tunai')
                ->where('kode_pembelian', $pembelian->kode_pembelian)
                ->update([
                    'total_harga' => $totalHargaNota,
                    'total_bayar' => $totalHargaNota + rand(0, 50000) // bayar pas atau ada kembalian
                ]);
        }
    }
}
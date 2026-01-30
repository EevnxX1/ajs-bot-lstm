<?php

namespace App\Http\Controllers;

use App\Models\Produk;
use App\Models\Customer;
use App\Models\Supplier;
use App\Models\Pengeluaran;
use Illuminate\Http\Request;
use App\Models\ReturCustomer;
use App\Models\PembelianTunai;
use App\Models\PembelianKredit;
use Illuminate\Support\Facades\Log;
use App\Models\ReturCustomerContent;
use App\Models\PembelianTunaiContent;
use App\Models\PembelianKreditContent;
use App\Models\PembayaranHutangCustomer;

class DashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'message' => 'Selamat datang di dashboard Aneka Jaya!'
        ]);
    }

    public function laporanLabaRugi(Request $request)
    {
        try {
            $request->validate([
                'tanggal_awal' => 'required|date',
                'tanggal_akhir' => 'required|date|after_or_equal:tanggal_awal',
            ]);

            $awal = $request->tanggal_awal;
            $akhir = $request->tanggal_akhir;

            // Penjualan Tunai
            $penjualanTunai = PembelianTunai::whereBetween('tanggal', [$awal, $akhir])->whereNull('deleted_at')->sum('total_harga');

            // 1. Ambil semua item terjual dalam rentang tanggal (lewat relasi PembelianTunai)
            $itemsTerjual = PembelianTunaiContent::with(['pembelian', 'produk'])
                ->whereHas('pembelian', function($query) use ($awal, $akhir) {
                    $query->whereBetween('tanggal', [$awal, $akhir])
                        ->whereNull('deleted_at');
                })->get();

            $totalLabaKotor = $itemsTerjual->sum(function($item) {
                // 1. Ambil Harga Jual yang tersimpan di baris transaksi (Field: harga)
                $hargaJualReal = $item->harga; 
                
                // 2. Ambil Harga Modal dari tabel produk (Field: harga_supplier)
                $hargaModal = $item->produk->harga_suplier;
                
                // 3. Jumlah barang terjual
                $qty = $item->qty; 

                // 4. Ambil diskon per satu satuan barang
                $diskonPerUnit = $item->diskon ?? 0;
                $untungPerUnit = $hargaJualReal - $hargaModal - $diskonPerUnit;
                $totalLabaBaris = $untungPerUnit * $qty;

                return $totalLabaBaris;
            });

            $jumlahSeluruhStok = Produk::withoutTrashed()->sum('stok');

            $jumlahItemProduk = Produk::withoutTrashed()->count();

            $penjualanKredit = PembelianKredit::withoutTrashed()
                ->whereBetween('tanggal', [$awal, $akhir])
                ->sum('total_harga');

            // Beban Operasional
            $beban = Pengeluaran::withoutTrashed()
                ->whereBetween('tanggal', [$awal, $akhir])
                ->sum('jumlah');

            // Pembayaran Hutang Customer
            $bayarCus = PembayaranHutangCustomer::withoutTrashed()
                ->whereBetween('tanggal', [$awal, $akhir])
                ->sum('jumlah_bayar');

            // Hitung Laba/Rugi
            $labaRugi = $totalLabaKotor - $beban;

            // Statistik Lain
            $jumlahCustomer = Customer::withoutTrashed()->count();
            $jumlahSupplier = Supplier::withoutTrashed()->count();

            $stokMenipis = Produk::withoutTrashed()
                ->where('stok', '<', 5)
                ->count();

            $stokHabis = Produk::withoutTrashed()
                ->where('stok', 0)
                ->count();

            $grafik = PembelianTunai::withoutTrashed()
            ->whereBetween('tanggal', [$awal, $akhir])
            ->get();

            $grafikPengeluaran = Pengeluaran::withoutTrashed()
            ->whereBetween('tanggal', [$awal, $akhir])
            ->get();

            return response()->json([
                'periode' => "$awal s/d $akhir",
                'laba_kotor' => $totalLabaKotor,
                'laba_rugi' => $labaRugi,
                'penjualan_tunai' => $penjualanTunai,
                'penjualan_kredit' => $penjualanKredit,
                'pengeluaran' => $beban,
                'customer' => $jumlahCustomer,
                'supplier' => $jumlahSupplier,
                'stok_menipis' => $stokMenipis,
                'stok_habis' => $stokHabis,
                'total_stok' => $jumlahSeluruhStok,
                'total_produk' => $jumlahItemProduk,
                'grafik' => $grafik,
                'grafik_pengeluaran' => $grafikPengeluaran
            ]);
        } catch (\Exception $e) {
            Log::error('Gagal hitung laba rugi: ' . $e->getMessage());
            return response()->json([
                'message' => 'Terjadi kesalahan saat menghitung laporan laba rugi',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}

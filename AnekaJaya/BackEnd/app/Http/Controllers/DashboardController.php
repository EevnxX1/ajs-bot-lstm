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

            // Penjualan (hanya yang belum dihapus)
            $penjualanTunai = PembelianTunai::withoutTrashed()
                ->whereBetween('tanggal', [$awal, $akhir])
                ->sum('total_harga');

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
            $labaRugi = $penjualanTunai + $bayarCus - $beban;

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
                'laba_rugi' => $labaRugi,
                'penjualan_tunai' => $penjualanTunai,
                'penjualan_kredit' => $penjualanKredit,
                'pengeluaran' => $beban,
                'customer' => $jumlahCustomer,
                'supplier' => $jumlahSupplier,
                'stok_menipis' => $stokMenipis,
                'stok_habis' => $stokHabis,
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

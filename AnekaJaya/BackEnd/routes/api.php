<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProdukController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\KategoriController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PengeluaranController;
use Illuminate\Session\Middleware\StartSession;
use App\Http\Controllers\ReturCustomerController;
use App\Http\Controllers\ReturSupplierController;
use App\Http\Controllers\PembelianTunaiController;
use App\Http\Controllers\PembelianKreditController;
use App\Http\Controllers\PembelianSupplierController;
use App\Http\Controllers\PembayaranHutangCustomerController;
use App\Http\Controllers\PembayaranHutangSupplierController;
use App\Http\Controllers\ChatbotController;

//  Auth routes
Route::post('/login', [AuthController::class, 'login']);


// 🛡️ Protected routes (hanya bisa diakses kalau sudah login)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::get('/data-user', [AuthController::class, 'index']);
    // Chatbot
    Route::post('/chatbot/chat', [ChatbotController::class, 'handleChat']);
    // buat akun baru
    Route::post('/register', [AuthController::class, 'register']);
    Route::get('/user/{id}', [AuthController::class, 'show']);
    Route::put('/user/{id}', [AuthController::class, 'update']);
    Route::delete('/user/{id}', [AuthController::class, 'destroy']);
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // ketegori
    Route::get('/kategori', [KategoriController::class, 'index']); // aktif
    Route::post('/kategori', [KategoriController::class, 'store']);
    Route::get('/kategori/{kode_kategori}', [KategoriController::class, 'show']);
    Route::put('/kategori/{kode_kategori}', [KategoriController::class, 'update']);
    Route::delete('/kategori/{kode_kategori}', [KategoriController::class, 'destroy']);
    // Soft delete opsional
    Route::get('/kategori-deleted', [KategoriController::class, 'deleted']);
    Route::post('/kategori/{kode_kategori}/restore', [KategoriController::class, 'restore']);

    // produk
    Route::get('/produk', [ProdukController::class, 'index']);
    Route::post('/produk', [ProdukController::class, 'store']);
    Route::get('/produk/{kode_produk}', [ProdukController::class, 'show']);
    Route::put('/produk/{kode_produk}', [ProdukController::class, 'update']);
    Route::delete('/produk/{kode_produk}', [ProdukController::class, 'destroy']);
    // Soft delete opsional
    Route::get('/produk-deleted', [ProdukController::class, 'deleted']);
    Route::post('/produk/{kode_produk}/restore', [ProdukController::class, 'restore']);

    // supplier
    Route::get('/supplier', [SupplierController::class, 'index']);
    Route::get('/supplier/{kode}', [SupplierController::class, 'show']);
    Route::get('/supplier/getkode/{kode}', [SupplierController::class, 'showByKode']);
    Route::post('/supplier', [SupplierController::class, 'store']);
    Route::put('/supplier/{kode}', [SupplierController::class, 'update']);
    Route::delete('/supplier/{kode}', [SupplierController::class, 'destroy']);
    Route::get('/supplier-deleted', [SupplierController::class, 'deleted']);
    Route::post('/supplier/{kode}/restore', [SupplierController::class, 'restore']);

    //pembelian supplier
    Route::get('/pembelian-supplier', [PembelianSupplierController::class, 'index']);
    Route::get('/pembelian-supplier/{kode}', [PembelianSupplierController::class, 'show']);
    Route::post('/pembelian-supplier', [PembelianSupplierController::class, 'store']);
    Route::put('/pembelian-supplier/{kode}', [PembelianSupplierController::class, 'update']);
    Route::delete('/pembelian-supplier/{kode}', [PembelianSupplierController::class, 'destroy']);

    // pembayaran hutang supplier
    Route::get('/pembayaran-hutang', [PembayaranHutangSupplierController::class, 'index']);
    Route::get('/pembayaran-hutang/{kode}', [PembayaranHutangSupplierController::class, 'show']);
    Route::post('/pembayaran-hutang', [PembayaranHutangSupplierController::class, 'store']);
    Route::get('/pembayaran-hutang/{kode}', [PembayaranHutangSupplierController::class, 'edit']);
    Route::put('/pembayaran-hutang/{kode}', [PembayaranHutangSupplierController::class, 'update']);
    Route::delete('/pembayaran-hutang/{kode}', [PembayaranHutangSupplierController::class, 'destroy']);

    //pengeluaran
    Route::get('/pengeluaran', [PengeluaranController::class, 'index']);
    Route::get('/pengeluaran/{kode}', [PengeluaranController::class, 'show']);
    Route::post('/pengeluaran', [PengeluaranController::class, 'store']);
    Route::delete('/pengeluaran/{kode}', [PengeluaranController::class, 'destroy']);

    // customer
    Route::get('/customer', [CustomerController::class, 'index']);
    Route::get('/customer/{kode}', [CustomerController::class, 'show']);
    Route::get('/customer/getkode/{kode}', [CustomerController::class, 'getByKode']);
    Route::post('/customer', [CustomerController::class, 'store']);
    Route::put('/customer/{kode}', [CustomerController::class, 'update']);
    Route::delete('/customer/{kode}', [CustomerController::class, 'destroy']);
    Route::get('/customer-deleted', [CustomerController::class, 'deleted']);
    Route::post('/customer/{kode}/restore', [CustomerController::class, 'restore']);

    // pembelian kredit
    Route::get('/pembelian-kredit', [PembelianKreditController::class, 'index']);
    Route::get('/pembelian-kredit/{kode}', [PembelianKreditController::class, 'show']);
    Route::post('/pembelian-kredit', [PembelianKreditController::class, 'store']);
    Route::put('/pembelian-kredit/{kode}', [PembelianKreditController::class, 'update']);
    Route::delete('/pembelian-kredit/{kode}', [PembelianKreditController::class, 'destroy']);

    // pembayaran hutang customer
    Route::get('/pembayaran-hutang-customer', [PembayaranHutangCustomerController::class, 'index']);
    Route::get('/pembayaran-hutang-customer/{kode}', [PembayaranHutangCustomerController::class, 'show']);
    Route::post('/pembayaran-hutang-customer', [PembayaranHutangCustomerController::class, 'store']);
    Route::get('/pembayaran-hutang-customer/{kode}', [PembayaranHutangCustomerController::class, 'edit']);
    Route::put('/pembayaran-hutang-customer/{kode}', [PembayaranHutangCustomerController::class, 'update']);
    Route::delete('/pembayaran-hutang-customer/{kode}', [PembayaranHutangCustomerController::class, 'destroy']);

    // pembelian tunai
    Route::get('/pembelian-tunai', [PembelianTunaiController::class, 'index']);
    Route::get('/pembelian-tunai/{kode}', [PembelianTunaiController::class, 'show']);
    Route::post('/pembelian-tunai', [PembelianTunaiController::class, 'store']);
    Route::put('/pembelian-tunai/{kode}', [PembelianTunaiController::class, 'update']);
    Route::delete('/pembelian-tunai/{kode}', [PembelianTunaiController::class, 'destroy']);

    // histori
    Route::get('/histori-pembelian-supplier', [PembelianSupplierController::class, 'histori']);
    Route::get('/histori-pembelian-kredit', [PembelianKreditController::class, 'histori']);
    Route::get('/histori-pembelian-tunai', [PembelianTunaiController::class, 'histori']);

    // invoice / struk
    Route::get('/invoice-tunai/{kode}', [PembelianTunaiController::class, 'invoice']);
    Route::get('/invoice-kredit/{kode}', [PembelianKreditController::class, 'invoice']);
    Route::get('/invoice-supplier/{kode}', [PembelianSupplierController::class, 'invoice']);
    Route::get('/invoice-tunai', [PembelianTunaiController::class, 'last']);

    // kartu stok
    Route::post('/produk/koreksi-stok', [ProdukController::class, 'koreksiStok']);
    Route::get('/produk/{kode}/mutasi-stok', [ProdukController::class, 'mutasiStok']);

    // retur supplier
    Route::post('/retur-supplier', [ReturSupplierController::class, 'store']);

    // retur customer
    Route::post('/retur-customer', [ReturCustomerController::class, 'store']);

    // laba rugi
    Route::get('/laba-rugi', [DashboardController::class, 'laporanLabaRugi']);
});

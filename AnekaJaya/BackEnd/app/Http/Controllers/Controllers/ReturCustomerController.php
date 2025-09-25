<?php

namespace App\Http\Controllers;

use App\Models\Produk;
use App\Models\Customer;
use Illuminate\Http\Request;
use App\Models\ReturCustomer;
use Illuminate\Support\Facades\DB;
use App\Models\ReturCustomerContent;

class ReturCustomerController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'tanggal' => 'required|date',
            'kode_customer' => 'required|exists:customer,kode_customer',
            'catatan' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.kode_produk' => 'required|exists:produk,kode_produk',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.alasan' => 'nullable|string',
        ]);

        DB::beginTransaction();

        try {
            $kodeRetur = 'RC' . now()->format('YmdHis');
            $totalRetur = 0;

            ReturCustomer::create([
                'kode_retur' => $kodeRetur,
                'tanggal' => $request->tanggal,
                'kode_customer' => $request->kode_customer,
                'catatan' => $request->catatan,
            ]);

            foreach ($request->items as $index => $item) {
                $produk = Produk::where('kode_produk', $item['kode_produk'])->first();

                $harga = $produk->harga_customer ?? 0;
                $subtotal = $harga * $item['qty'];
                $totalRetur += $subtotal;

                $kodeContent = 'RCC' . now()->format('YmdHis') . $index;

                ReturCustomerContent::create([
                    'kode_retur_content' => $kodeContent,
                    'kode_retur' => $kodeRetur,
                    'kode_produk' => $item['kode_produk'],
                    'qty' => $item['qty'],
                    'alasan' => $item['alasan'] ?? null,
                ]);

                $produk->increment('stok', $item['qty']);

                catatKartuStok($item['kode_produk'], $item['qty'], 'Retur dari customer: ' . ($item['alasan'] ?? '-'), $kodeRetur);
            }
            $customer = Customer::where('kode_customer', $request->kode_customer)->first();

            if ($customer->saldo_hutang > 0) {
                $pengurang = min($customer->saldo_hutang, $totalRetur);
                $customer->decrement('saldo_hutang', $pengurang);
            }

            // Customer::where('kode_customer', $request->kode_customer)->decrement('saldo_hutang', $totalRetur);

            DB::commit();

            return response()->json([
                'message' => 'Retur customer berhasil disimpan',
                'kode_retur' => $kodeRetur,
                'total_retur' => $totalRetur
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Gagal menyimpan retur',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}

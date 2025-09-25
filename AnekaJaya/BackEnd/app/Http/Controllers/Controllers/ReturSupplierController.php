<?php

namespace App\Http\Controllers;

use App\Models\Produk;
use App\Models\Supplier;
use Illuminate\Http\Request;
use App\Models\ReturSupplier;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Models\ReturSupplierContent;

class ReturSupplierController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'tanggal' => 'required|date',
            'kode_supplier' => 'required|exists:supplier,kode_supplier',
            'catatan' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.kode_produk' => 'required|exists:produk,kode_produk',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.alasan' => 'nullable|string',
        ]);

        DB::beginTransaction();

        try {
            $kodeRetur = 'RS' . now()->format('YmdHis');
            $totalRetur = 0;

            ReturSupplier::create([
                'kode_retur' => $kodeRetur,
                'tanggal' => $request->tanggal,
                'kode_supplier' => $request->kode_supplier,
                'catatan' => $request->catatan,
            ]);

            foreach ($request->items as $index => $item) {
                $produk = Produk::where('kode_produk', $item['kode_produk'])->first();

                if ($produk->stok < $item['qty']) {
                    return response()->json([
                        'message' => "Stok produk {$produk->nama_produk} tidak mencukupi untuk diretur"
                    ], 400);
                }

                $harga = $produk->harga_suplier;
                $subtotal = $harga * $item['qty'];
                $totalRetur += $subtotal;

                Log::info("Harga: $harga | Qty: {$item['qty']} | Subtotal: $subtotal");

                $kodeContent = 'RSC' . now()->format('YmdHis') . $index;

                ReturSupplierContent::create([
                    'kode_retur_content' => $kodeContent,
                    'kode_retur' => $kodeRetur,
                    'kode_produk' => $item['kode_produk'],
                    'qty' => $item['qty'],
                    'alasan' => $item['alasan'] ?? null,
                ]);

                $produk->decrement('stok', $item['qty']);

                catatKartuStok($item['kode_produk'], $item['qty'], 'Retur ke supplier: ' . ($item['alasan'] ?? '-'), $kodeRetur);
            }

            // Supplier::where('kode_supplier', $request->kode_supplier)->decrement('saldo_hutang', $totalRetur);
            $supplier = Supplier::where('kode_supplier', $request->kode_supplier)->first();

            if ($supplier->saldo_hutang > 0) {
                $pengurang = min($supplier->saldo_hutang, $totalRetur);
                $supplier->decrement('saldo_hutang', $pengurang);
            }

            DB::commit();

            return response()->json([
                'message' => 'Retur supplier berhasil disimpan',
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

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pembayaran_hutang_supplier', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pembayaran')->unique();
            $table->string('kode_supplier');
            $table->date('tanggal');
            $table->string('kode_pembelian');
            $table->string('via');
            $table->string('bank')->nullable();
            $table->string('nomor_rekening')->nullable();
            $table->string('nomor_giro')->nullable();
            $table->date('giro_tempo')->nullable();
            $table->double('jumlah_bayar');
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('kode_supplier')->references('kode_supplier')->on('supplier');
            $table->foreign('kode_pembelian')->references('kode_pembelian')->on('pembelian_supplier');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembayaran_hutang_supplier');
    }
};

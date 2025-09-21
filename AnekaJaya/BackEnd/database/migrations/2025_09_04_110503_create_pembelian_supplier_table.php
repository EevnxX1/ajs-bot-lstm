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
        Schema::create('pembelian_supplier', function (Blueprint $table) {
            $table->id();
            $table->date('tanggal');
            $table->string('kode_pembelian')->unique();
            $table->string('kode_supplier');
            $table->integer('termin')->nullable();
            $table->date('tempo')->nullable();
            $table->double('total_harga');
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('kode_supplier')->references('kode_supplier')->on('supplier');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembelian_supplier');
    }
};

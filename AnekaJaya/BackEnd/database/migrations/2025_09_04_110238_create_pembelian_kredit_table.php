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
        Schema::create('pembelian_kredit', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pembelian')->unique();
            $table->string('kode_customer');
            $table->date('tanggal');
            $table->integer('termin');
            $table->date('tempo');
            $table->double('total_harga');
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('kode_customer')->references('kode_customer')->on('customer');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembelian_kredit');
    }
};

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
        Schema::create('pembelian_tunai_content', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pembelian_content')->unique();
            $table->string('kode_pembelian');
            $table->string('kode_produk');
            $table->integer('harga');
            $table->integer('qty');
            $table->integer('diskon')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('kode_pembelian')->references('kode_pembelian')->on('pembelian_tunai');
            $table->foreign('kode_produk')->references('kode_produk')->on('produk');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembelian_tunai_contents');
    }
};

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
        Schema::create('pembelian_supplier_content', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pembelian_content')->unique();
            $table->string('kode_pembelian');
            $table->string('kode_supplier');
            $table->string('kode_produk');
            $table->integer('qty');
            $table->double('subtotal');
            $table->softDeletes();
            $table->timestamps();
            $table->foreign('kode_pembelian')->references('kode_pembelian')->on('pembelian_supplier');
            $table->foreign('kode_supplier')->references('kode_supplier')->on('supplier');
            $table->foreign('kode_produk')->references('kode_produk')->on('produk');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembelian_supplier_content');
    }
};

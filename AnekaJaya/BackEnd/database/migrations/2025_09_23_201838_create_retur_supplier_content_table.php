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
        Schema::create('retur_supplier_content', function (Blueprint $table) {
            $table->id();
            $table->string('kode_retur_content')->unique();
            $table->string('kode_retur');
            $table->string('kode_produk');
            $table->integer('qty');
            $table->text('alasan')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('kode_retur')->references('kode_retur')->on('retur_supplier');
            $table->foreign('kode_produk')->references('kode_produk')->on('produk');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('retur_supplier_content');
    }
};

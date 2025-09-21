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
        Schema::create('kartu_stoks', function (Blueprint $table) {
            $table->id();
            $table->string('kode_kartu');
            $table->string('kode_produk');
            $table->integer('qty');
            $table->text('keterangan')->nullable();
            $table->string('refrensi')->nullable();
            $table->softDeletes();
            $table->timestamps();
            $table->foreign('kode_produk')->references('kode_produk')->on('produk');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('kartu_stoks');
    }
};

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
        Schema::create('supplier', function (Blueprint $table) {
            $table->id();
            $table->string('kode_supplier')->unique();
            $table->string('nama_supplier');
            $table->text('alamat');
            $table->string('kota');
            $table->integer('syarat_bayar')->nullable();
            $table->string('nomor_hp');
            $table->string('nama_kontak');
            $table->string('bank')->nullable();
            $table->string('nomor_rekening')->nullable();
            $table->double('saldo_hutang')->default(0);
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('supplier');
    }
};

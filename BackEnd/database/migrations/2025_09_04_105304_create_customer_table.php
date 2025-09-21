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
        Schema::create('customer', function (Blueprint $table) {
            $table->id();
            $table->string('kode_customer')->unique();
            $table->string('nama_customer');
            $table->text('alamat');
            $table->string('kota');
            $table->integer('syarat_bayar')->nullable();
            $table->string('nomor_hp');
            $table->string('nama_kontak');
            $table->string('bank')->nullable();
            $table->string('nomor_rekening')->nullable();
            $table->double('saldo_hutang');
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};

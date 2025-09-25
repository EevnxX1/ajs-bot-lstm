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
        Schema::create('retur_supplier', function (Blueprint $table) {
            $table->id();
            $table->string('kode_retur')->unique();
            $table->date('tanggal');
            $table->string('kode_supplier');
            $table->text('catatan')->nullable();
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
        Schema::dropIfExists('retur_supplier');
    }
};

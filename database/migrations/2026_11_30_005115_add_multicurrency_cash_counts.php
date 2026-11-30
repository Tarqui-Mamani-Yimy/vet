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
        Schema::create('cash_counts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cash_session_id')->constrained()->cascadeOnDelete();
            $table->string('stage', 16);
            $table->string('currency', 3);
            $table->decimal('denomination', 10, 2);
            $table->unsignedInteger('quantity');
            $table->timestamps();

            $table->unique(['cash_session_id', 'stage', 'currency', 'denomination']);
        });

        Schema::table('cash_sessions', function (Blueprint $table) {
            $table->decimal('opening_amount_usd', 12, 2)->nullable()->after('opening_amount');
            $table->decimal('counted_cash_usd', 12, 2)->nullable()->after('counted_cash');
            $table->decimal('difference_usd', 12, 2)->nullable()->after('difference');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cash_sessions', function (Blueprint $table) {
            $table->dropColumn(['opening_amount_usd', 'counted_cash_usd', 'difference_usd']);
        });
        Schema::dropIfExists('cash_counts');
    }
};

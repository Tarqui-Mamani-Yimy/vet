<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exchange_rates', function (Blueprint $table): void {
            $table->id();
            $table->decimal('buy_average', 12, 2);
            $table->decimal('sell_average', 12, 2);
            $table->decimal('rate', 12, 2);
            $table->timestamp('fetched_at');
            $table->timestamps();
            $table->index('fetched_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exchange_rates');
    }
};

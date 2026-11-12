<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vaccines', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('laboratory');
            $table->string('product_type', 24);
            $table->json('species');
            $table->unsignedSmallInteger('doses_count');
            $table->unsignedInteger('interval_days')->nullable();
            $table->boolean('requires_booster')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['is_active', 'product_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vaccines');
    }
};

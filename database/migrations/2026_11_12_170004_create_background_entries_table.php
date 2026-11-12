<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('background_entries', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pet_id')->constrained()->restrictOnDelete();
            $table->foreignId('vet_id')->constrained('users')->restrictOnDelete();
            $table->string('type', 32);
            $table->text('description');
            $table->timestamps();
            $table->index(['pet_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('background_entries');
    }
};

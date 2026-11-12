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
        Schema::create('pets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_id')->constrained()->restrictOnDelete();
            $table->string('name', 120);
            $table->string('species', 32);
            $table->string('breed', 120)->nullable();
            $table->string('sex', 16);
            $table->date('birth_date');
            $table->string('color', 120)->nullable();
            $table->text('distinguishing_marks')->nullable();
            $table->boolean('is_sterilized')->default(false);
            $table->string('status', 32)->default('activo');
            $table->text('status_reason')->nullable();
            $table->date('status_date')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pets');
    }
};

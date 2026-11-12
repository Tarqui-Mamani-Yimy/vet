<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attachments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('consultation_id')->constrained()->restrictOnDelete();
            $table->foreignId('vet_id')->constrained('users')->restrictOnDelete();
            $table->string('study_type', 24);
            $table->string('original_name');
            $table->string('path')->unique();
            $table->string('mime_type', 127);
            $table->unsignedBigInteger('size');
            $table->timestamp('voided_at')->nullable();
            $table->text('void_reason')->nullable();
            $table->timestamps();
            $table->index(['consultation_id', 'voided_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attachments');
    }
};

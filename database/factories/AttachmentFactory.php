<?php

namespace Database\Factories;

use App\Enums\StudyType;
use App\Models\Attachment;
use App\Models\Consultation;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Attachment>
 */
class AttachmentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'consultation_id' => Consultation::factory(),
            'vet_id' => User::factory()->state(['role' => 'veterinario']),
            'study_type' => StudyType::Otro,
            'original_name' => 'study.pdf',
            'path' => 'attachments/'.fake()->uuid().'/study.pdf',
            'mime_type' => 'application/pdf',
            'size' => 100,
            'voided_at' => null,
            'void_reason' => null,
        ];
    }
}

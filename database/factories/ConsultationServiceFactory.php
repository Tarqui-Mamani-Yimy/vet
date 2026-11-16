<?php

namespace Database\Factories;

use App\Models\Consultation;
use App\Models\ConsultationService;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;

class ConsultationServiceFactory extends Factory
{
    protected $model = ConsultationService::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'consultation_id' => Consultation::factory(),
            'service_id' => Service::factory(),
            'quantity' => 1,
        ];
    }
}

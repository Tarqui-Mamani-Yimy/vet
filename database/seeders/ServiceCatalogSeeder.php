<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceCatalogSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['Consulta general', 'Evaluación clínica integral', '100.00'],
            ['Consulta de control', 'Seguimiento de tratamiento', '60.00'],
            ['Vacunación', 'Aplicación de vacuna', '40.00'],
            ['Desparasitación', 'Administración de antiparasitario', '35.00'],
            ['Curación', 'Limpieza y curación de herida', '50.00'],
            ['Baño medicado', 'Baño terapéutico', '80.00'],
            ['Radiografía', 'Estudio radiográfico', '150.00'],
            ['Laboratorio', 'Análisis clínico básico', '120.00'],
        ] as [$name, $description, $price]) {
            Service::query()->firstOrCreate(['name' => $name], ['description' => $description, 'price' => $price, 'is_active' => true]);
        }
    }
}

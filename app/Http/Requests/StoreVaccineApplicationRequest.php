<?php

namespace App\Http\Requests;

use App\Enums\PetStatus;
use App\Enums\Role;
use App\Models\Pet;
use App\Models\Vaccine;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVaccineApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === Role::Veterinario;
    }

    public function rules(): array
    {
        $pet = $this->route('pet');

        return [
            'vaccine_id' => ['required', 'integer', 'exists:vaccines,id'],
            'consultation_id' => ['nullable', 'integer', Rule::exists('consultations', 'id')->where('pet_id', $pet instanceof Pet ? $pet->id : null)],
            'lot_number' => ['required', 'string', 'max:255'],
            'applied_at' => ['required', 'date', 'before_or_equal:today'],
            'next_dose_date' => ['nullable', 'date', 'after:applied_at'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }

    public function after(): array
    {
        return [function ($validator): void {
            $pet = $this->route('pet');
            $vaccineId = $this->integer('vaccine_id');
            $vaccine = $vaccineId > 0 ? Vaccine::query()->find($vaccineId) : null;

            if ($pet instanceof Pet && $pet->status !== PetStatus::Activo) {
                $validator->errors()->add('pet_id', 'El paciente está registrado como fallecido o dado de baja y no puede recibir nuevas vacunas.');
            }

            if ($vaccine !== null && ! $vaccine->is_active) {
                $validator->errors()->add('vaccine_id', 'La vacuna seleccionada está inactiva.');
            } elseif ($pet instanceof Pet && $vaccine !== null && ! in_array($pet->species->value, $vaccine->species, true)) {
                $validator->errors()->add('vaccine_id', 'La vacuna no es compatible con la especie del paciente.');
            }
        }];
    }
}

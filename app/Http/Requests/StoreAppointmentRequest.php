<?php

namespace App\Http\Requests;

use App\Models\Appointment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Appointment::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'pet_id' => ['required', 'integer', 'exists:pets,id'],
            'vet_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', 'veterinario')->where('is_active', true)],
            'date' => ['required', 'date'],
            'time' => ['required', 'date_format:H:i', 'regex:/^(0[89]|1[0-7]):(00|30)$/'],
            'reason' => ['required', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return ['time.regex' => 'Seleccioná un horario disponible entre las 08:00 y las 17:30.'];
    }
}

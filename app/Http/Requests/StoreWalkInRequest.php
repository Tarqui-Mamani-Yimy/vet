<?php

namespace App\Http\Requests;

use App\Models\Appointment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWalkInRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('createWalkIn', Appointment::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'pet_id' => ['required', 'integer', 'exists:pets,id'],
            'vet_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', 'veterinario')->where('is_active', true)],
            'reason' => ['required', 'string', 'max:1000'],
        ];
    }
}

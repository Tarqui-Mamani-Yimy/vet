<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RescheduleAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('appointment')) ?? false;
    }

    public function rules(): array
    {
        return [
            'vet_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', 'veterinario')->where('is_active', true)],
            'date' => ['required', 'date'],
            'time' => ['required', 'date_format:H:i', 'regex:/^(0[89]|1[0-7]):(00|30)$/'],
        ];
    }
}

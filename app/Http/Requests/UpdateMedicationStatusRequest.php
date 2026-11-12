<?php

namespace App\Http\Requests;

use App\Enums\Role;
use Illuminate\Foundation\Http\FormRequest;

class UpdateMedicationStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === Role::Administrador;
    }

    public function rules(): array
    {
        return ['is_active' => ['required', 'boolean']];
    }
}

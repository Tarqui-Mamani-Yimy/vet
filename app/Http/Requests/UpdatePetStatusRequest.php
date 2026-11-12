<?php

namespace App\Http\Requests;

use App\Enums\PetStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePetStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('changeStatus', [$this->route('pet'), $this->input('status')]) ?? false;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in([PetStatus::Fallecido->value, PetStatus::Baja->value])],
            'date' => ['required', 'date', 'before_or_equal:today'],
            'reason' => ['required', 'string', 'max:1000'],
        ];
    }
}

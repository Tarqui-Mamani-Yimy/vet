<?php

namespace App\Http\Requests;

use App\Enums\Sex;
use App\Enums\Species;
use App\Models\Pet;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Pet::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'species' => ['required', Rule::enum(Species::class)],
            'breed' => ['nullable', 'string', 'max:100'],
            'sex' => ['required', Rule::enum(Sex::class)],
            'birth_date' => ['required', 'date', 'before_or_equal:today'],
            'color' => ['nullable', 'string', 'max:100'],
            'distinguishing_marks' => ['nullable', 'string', 'max:255'],
            'is_sterilized' => ['required', 'boolean'],
        ];
    }
}

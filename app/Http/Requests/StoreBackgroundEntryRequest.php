<?php

namespace App\Http\Requests;

use App\Enums\BackgroundType;
use App\Models\Consultation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBackgroundEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Consultation::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(BackgroundType::class)],
            'description' => ['required', 'string', 'max:10000'],
        ];
    }
}

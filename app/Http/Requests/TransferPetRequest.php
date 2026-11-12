<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TransferPetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('pet')) ?? false;
    }

    public function rules(): array
    {
        return ['owner_id' => ['required', 'integer', 'exists:owners,id']];
    }
}

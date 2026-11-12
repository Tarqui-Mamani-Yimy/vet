<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterArrivalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('registerArrival', $this->route('appointment')) ?? false;
    }

    public function rules(): array
    {
        return [];
    }
}

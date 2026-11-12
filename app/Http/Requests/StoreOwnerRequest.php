<?php

namespace App\Http\Requests;

use App\Models\Owner;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class StoreOwnerRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('create', Owner::class) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'ci' => ['required', 'string', 'max:30', Rule::unique('owners', 'ci')],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return ['ci.unique' => 'El CI ya pertenece a otro propietario.'];
    }

    protected function failedValidation(Validator $validator): void
    {
        $owner = Owner::query()->where('ci', (string) $this->input('ci'))->first();
        if ($owner !== null && $validator->errors()->has('ci')) {
            throw new HttpResponseException(back()->withErrors($validator)->withInput()->with('existing_owner_id', $owner->id));
        }

        parent::failedValidation($validator);
    }
}

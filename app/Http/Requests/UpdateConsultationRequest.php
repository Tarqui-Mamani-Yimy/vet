<?php

namespace App\Http\Requests;

use App\Enums\DiagnosisType;
use App\Enums\Role;
use App\Models\Consultation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateConsultationRequest extends FormRequest
{
    public function authorize(): bool
    {
        $consultation = $this->route('consultation');

        return $consultation instanceof Consultation
            && $this->user()?->role === Role::Veterinario
            && $consultation->vet_id === $this->user()->id;
    }

    public function rules(): array
    {
        return [
            'reason' => ['required', 'string', 'max:2000'],
            'anamnesis' => ['required', 'string', 'max:5000'],
            'weight' => ['required', 'numeric', 'between:0.01,200', 'decimal:0,2'],
            'temperature' => ['required', 'numeric', 'between:30,45', 'decimal:0,1'],
            'heart_rate' => ['nullable', 'integer', 'between:1,400'],
            'respiratory_rate' => ['nullable', 'integer', 'between:1,400'],
            'physical_exam' => ['required', 'string', 'max:5000'],
            'diagnosis' => ['nullable', 'string', 'max:5000', 'required_with:diagnosis_type'],
            'diagnosis_type' => ['nullable', Rule::enum(DiagnosisType::class), 'required_with:diagnosis'],
        ];
    }
}

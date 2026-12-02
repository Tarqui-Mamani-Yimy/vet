<?php

namespace App\Http\Requests;

use App\Enums\DiagnosisType;
use App\Enums\PetStatus;
use App\Models\Consultation;
use App\Models\Pet;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreConsultationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Consultation::class) ?? false;
    }

    public function rules(): array
    {
        $pet = $this->route('pet');

        return [
            'appointment_id' => ['required', 'integer'],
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

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['appointment_id.required' => 'Inicie la consulta desde la cola de atención con «Atender».'];
    }

    /** @return array<int, callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            $pet = $this->route('pet');

            if ($pet instanceof Pet && $pet->status !== PetStatus::Activo) {
                $validator->errors()->add(
                    'pet_id',
                    'El paciente está registrado como fallecido o dado de baja y no puede recibir nuevas consultas.',
                );
            }
        }];
    }
}

<?php

namespace App\Http\Requests;

use App\Enums\StudyType;
use App\Models\Consultation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAttachmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $consultation = $this->route('consultation');

        return $consultation instanceof Consultation
            && ($this->user()?->can('addAttachment', $consultation) ?? false);
    }

    public function rules(): array
    {
        return [
            'study_type' => ['required', Rule::enum(StudyType::class)],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        $message = 'Solo se permiten archivos PDF, JPG o PNG de hasta 10 MB.';

        return [
            'file.required' => $message,
            'file.file' => $message,
            'file.mimes' => $message,
            'file.max' => $message,
        ];
    }
}

<?php

namespace App\Http\Requests;

use App\Enums\NoteType;
use App\Models\Consultation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreConsultationNoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        $consultation = $this->route('consultation');

        return $consultation instanceof Consultation
            && ($this->user()?->can('addNote', $consultation) ?? false);
    }

    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(NoteType::class)],
            'body' => ['required', 'string', 'min:1', 'max:10000'],
        ];
    }
}

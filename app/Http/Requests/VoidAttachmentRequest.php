<?php

namespace App\Http\Requests;

use App\Models\Attachment;
use Illuminate\Foundation\Http\FormRequest;

class VoidAttachmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $attachment = $this->route('attachment');

        return $attachment instanceof Attachment
            && ($this->user()?->can('addAttachment', $attachment->consultation) ?? false);
    }

    public function rules(): array
    {
        return ['reason' => ['required', 'string', 'max:5000']];
    }
}

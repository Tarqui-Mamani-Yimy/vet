<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

class PasswordMeetsRn14 implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || mb_strlen($value) < 8 || preg_match('/\p{L}/u', $value) !== 1 || preg_match('/\d/', $value) !== 1) {
            $fail('La contraseña debe tener al menos 8 caracteres, con letras y números.');
        }
    }
}

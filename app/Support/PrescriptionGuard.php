<?php

namespace App\Support;

use App\Models\Treatment;
use Symfony\Component\HttpKernel\Exception\HttpException;

class PrescriptionGuard
{
    public function assertReady(Treatment $treatment): void
    {
        if ($treatment->dose_mg === null || blank($treatment->frequency)) {
            throw new HttpException(422, 'La receta no puede generarse: falta la dosis o la frecuencia.');
        }
    }
}

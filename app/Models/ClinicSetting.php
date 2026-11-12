<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'nit', 'address', 'phone', 'logo_path'])]
class ClinicSetting extends Model
{
    protected $table = 'clinic_settings';

    public $incrementing = false;

    protected function casts(): array
    {
        return ['id' => 'integer'];
    }
}

<?php

namespace App\Support;

use App\Models\ClinicSetting;
use Illuminate\Support\Facades\Storage;

class ClinicSettings
{
    /** @return array{name:string,nit:string,address:string,phone:string,logo_url:?string} */
    public static function make(): array
    {
        $settings = ClinicSetting::query()->find(1);
        $fallback = config('clinic');

        return [
            'name' => $settings?->name ?? $fallback['name'] ?? '',
            'nit' => $settings?->nit ?? $fallback['nit'] ?? '',
            'address' => $settings?->address ?? $fallback['address'] ?? '',
            'phone' => $settings?->phone ?? $fallback['phone'] ?? '',
            'logo_url' => $settings?->logo_path ? Storage::disk('public')->url($settings->logo_path) : ($fallback['logo_url'] ?? null),
        ];
    }
}

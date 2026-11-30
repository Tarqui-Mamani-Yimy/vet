<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Models\ClinicSetting;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ClinicSettingsController extends Controller
{
    public function update(Request $request, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:255'], 'nit' => ['required', 'string', 'max:100'], 'address' => ['required', 'string', 'max:255'], 'phone' => ['required', 'string', 'max:100'], 'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png', 'max:2048']]);
        $setting = ClinicSetting::query()->find(1);
        $old = $setting?->only(['name', 'nit', 'address', 'phone', 'logo_path']);
        $path = $setting?->logo_path;
        if ($request->hasFile('logo')) {
            if ($path) {
                Storage::disk('public')->delete($path);
            }
            $path = $request->file('logo')->store('clinic', 'public');
        }
        $setting ??= new ClinicSetting;
        $setting->id = 1;
        $setting->fill([...collect($data)->except('logo')->all(), 'logo_path' => $path]);
        $setting->save();
        $audit->log($request->user(), 'catalogo', AuditAction::ClinicUpdated, 'Actualizó los datos de la clínica.', $old, ['name' => $data['name'], 'nit' => $data['nit'], 'address' => $data['address'], 'phone' => $data['phone']]);

        return to_route('catalogos');
    }
}

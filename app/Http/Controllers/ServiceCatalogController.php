<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Models\Service;
use App\Services\AuditLogger;
use App\Support\ServiceData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ServiceCatalogController extends Controller
{
    public function store(Request $request, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:255'], 'description' => ['required', 'string'], 'price' => ['required', 'numeric', 'gt:0', 'decimal:0,2']]);
        if (Service::query()->whereRaw('LOWER(name) = LOWER(?)', [$data['name']])->exists()) {
            return back()->withErrors(['name' => 'Ya existe un servicio con ese nombre.']);
        }
        $service = DB::transaction(fn () => Service::query()->create($data));
        $audit->log($request->user(), 'catalogo', AuditAction::Create, 'Registró un servicio.', newValues: ServiceData::make($service));

        return to_route('catalogos');
    }

    public function update(Request $request, Service $service, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:255'], 'description' => ['required', 'string'], 'price' => ['required', 'numeric', 'gt:0', 'decimal:0,2']]);
        if (Service::query()->whereRaw('LOWER(name) = LOWER(?)', [$data['name']])->whereKeyNot($service->id)->exists()) {
            return back()->withErrors(['name' => 'Ya existe un servicio con ese nombre.']);
        }
        $old = ServiceData::make($service);
        $service->update($data);
        $audit->log($request->user(), 'catalogo', AuditAction::Update, 'Actualizó un servicio.', $old, ServiceData::make($service->fresh()));

        return to_route('catalogos');
    }

    public function status(Request $request, Service $service, AuditLogger $audit): RedirectResponse
    {
        $data = $request->validate(['is_active' => ['required', 'boolean']]);
        $service->update($data);
        $audit->log($request->user(), 'catalogo', AuditAction::Status, 'Actualizó el estado de un servicio.', newValues: ServiceData::make($service->fresh()));

        return to_route('catalogos');
    }
}

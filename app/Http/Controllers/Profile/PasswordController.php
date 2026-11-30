<?php

namespace App\Http\Controllers\Profile;

use App\Enums\AuditAction;
use App\Http\Controllers\Controller;
use App\Rules\PasswordMeetsRn14;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PasswordController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('Profile/Password');
    }

    public function update(Request $request, AuditLogger $auditLogger): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'confirmed', new PasswordMeetsRn14],
        ], [
            'current_password.current_password' => 'La contraseña actual no es correcta.',
            'password.confirmed' => 'La confirmación de la contraseña no coincide.',
        ]);
        $user = $request->user();
        $user->forceFill(['password' => $validated['password'], 'must_change_password' => false])->save();
        $auditLogger->log($user, 'auth', AuditAction::PasswordChanged, 'Contraseña cambiada desde el perfil.');

        return redirect()->route('dashboard')->with('success', 'La contraseña se actualizó correctamente.');
    }
}

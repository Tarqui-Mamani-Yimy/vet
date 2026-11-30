<?php

namespace App\Http\Controllers\Auth;

use App\Enums\AuditAction;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditLogger;
use App\Support\ClinicSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticationController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Login', ['clinicName' => ClinicSettings::make()['name']]);
    }

    public function store(Request $request, AuditLogger $auditLogger): RedirectResponse
    {
        $validated = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ]);

        $user = User::query()->where('username', $validated['username'])->first();
        if ($user !== null && ! $user->is_active) {
            $auditLogger->log($user, 'auth', AuditAction::LoginDeactivated, 'Intento de inicio de sesión de cuenta desactivada.');

            return back()->withErrors(['username' => 'Cuenta desactivada; comuníquese con el Administrador.']);
        }

        if ($user === null || ! Hash::check($validated['password'], $user->password)) {
            $auditLogger->log($user, 'auth', AuditAction::LoginFailed, 'Usuario o contraseña incorrectos.', newValues: [
                'username' => $validated['username'],
            ]);

            return back()->withErrors(['username' => 'Usuario o contraseña incorrectos']);
        }

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();
        $auditLogger->log($user, 'auth', AuditAction::LoginSucceeded, 'Inicio de sesión exitoso.');

        return redirect()->route($user->must_change_password ? 'profile.password.edit' : 'dashboard');
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}

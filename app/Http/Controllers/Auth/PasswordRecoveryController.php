<?php

namespace App\Http\Controllers\Auth;

use App\Enums\AuditAction;
use App\Http\Controllers\Controller;
use App\Jobs\SendPasswordRecoveryCode;
use App\Models\PasswordRecoveryCode;
use App\Models\User;
use App\Rules\PasswordMeetsRn14;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class PasswordRecoveryController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function edit(Request $request): Response
    {
        return Inertia::render('Auth/ResetPassword', ['login' => $request->query('login', '')]);
    }

    public function sendCode(Request $request): RedirectResponse
    {
        $validated = $request->validate(['login' => ['required', 'string', 'max:255']]);
        $login = $validated['login'];
        SendPasswordRecoveryCode::dispatch($login);

        return redirect()->route('password.reset', ['login' => $login])
            ->with('success', 'Si existe una cuenta activa, enviaremos un código de recuperación al correo registrado.');
    }

    public function reset(Request $request, AuditLogger $auditLogger): RedirectResponse
    {
        $validated = $request->validate([
            'login' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:6'],
            'password' => ['required', 'string', 'confirmed', new PasswordMeetsRn14],
        ], [
            'password.confirmed' => 'La confirmación de la contraseña no coincide.',
        ]);
        $user = User::query()
            ->where('is_active', true)
            ->where(fn ($query) => $query->where('username', $validated['login'])->orWhere('email', $validated['login']))
            ->first();

        $reset = $user === null ? null : DB::transaction(function () use ($user, $validated): ?PasswordRecoveryCode {
            $codes = PasswordRecoveryCode::query()
                ->where('user_id', $user->id)
                ->whereNull('used_at')
                ->where('expires_at', '>', now())
                ->lockForUpdate()
                ->get();

            foreach ($codes as $code) {
                if (Hash::check($validated['code'], $code->code_hash)) {
                    $code->forceFill(['used_at' => now()])->save();

                    return $code;
                }
            }

            foreach ($codes as $code) {
                $code->increment('failed_attempts');
            }

            if ($codes->contains(fn (PasswordRecoveryCode $code): bool => $code->failed_attempts >= 5)) {
                PasswordRecoveryCode::query()
                    ->where('user_id', $user->id)
                    ->whereNull('used_at')
                    ->where('expires_at', '>', now())
                    ->update(['used_at' => now(), 'updated_at' => now()]);
            }

            return null;
        });

        if ($user === null || $reset === null) {
            return back()->withErrors(['code' => 'El código es inválido o venció. Solicitá uno nuevo.']);
        }

        $user->forceFill(['password' => $validated['password'], 'must_change_password' => false])->save();
        $auditLogger->log($user, 'auth', AuditAction::PasswordReset, 'Contraseña restablecida mediante código.');

        return redirect()->route('login')->with('success', 'La contraseña se actualizó correctamente.');
    }
}

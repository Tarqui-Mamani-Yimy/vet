<?php

namespace App\Http\Controllers\Auth;

use App\Enums\AuditAction;
use App\Http\Controllers\Controller;
use App\Jobs\SendPasswordResetLink;
use App\Models\PasswordRecoveryCode;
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
    public const MAX_FAILED_ATTEMPTS = 5;

    private const INVALID_LINK_MESSAGE = 'El enlace es inválido o venció. Solicita uno nuevo.';

    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendLink(Request $request): RedirectResponse
    {
        $validated = $request->validate(['login' => ['required', 'string', 'max:255']]);
        SendPasswordResetLink::dispatch($validated['login']);

        return redirect()->route('password.forgot')
            ->with('success', 'Si existe una cuenta activa, enviaremos un enlace de recuperación al correo registrado.');
    }

    public function edit(int $recovery, string $token): Response
    {
        $isValid = $this->usableRecovery($recovery, $token) !== null;

        return Inertia::render('Auth/ResetPassword', [
            'valid' => $isValid,
            'recovery' => $isValid ? $recovery : null,
            'token' => $isValid ? $token : null,
        ]);
    }

    public function reset(Request $request, AuditLogger $auditLogger): RedirectResponse
    {
        $validated = $request->validate([
            'recovery' => ['required', 'integer'],
            'token' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'confirmed', new PasswordMeetsRn14],
        ], [
            'password.confirmed' => 'La confirmación de la contraseña no coincide.',
        ]);

        $recovery = DB::transaction(function () use ($validated): ?PasswordRecoveryCode {
            $recovery = PasswordRecoveryCode::query()
                ->whereKey($validated['recovery'])
                ->whereNull('used_at')
                ->where('expires_at', '>', now())
                ->whereHas('user', fn ($query) => $query->where('is_active', true))
                ->lockForUpdate()
                ->first();

            if ($recovery === null) {
                return null;
            }

            if (! Hash::check($validated['token'], $recovery->code_hash)) {
                $recovery->increment('failed_attempts');
                if ($recovery->failed_attempts >= self::MAX_FAILED_ATTEMPTS) {
                    $recovery->forceFill(['used_at' => now()])->save();
                }

                return null;
            }

            $recovery->forceFill(['used_at' => now()])->save();
            $recovery->user->forceFill(['password' => $validated['password'], 'must_change_password' => false])->save();

            return $recovery;
        });

        if ($recovery === null) {
            return back()->withErrors(['token' => self::INVALID_LINK_MESSAGE]);
        }

        $auditLogger->log($recovery->user, 'auth', AuditAction::PasswordReset, 'Contraseña restablecida mediante enlace de recuperación.');

        return redirect()->route('login')->with('success', 'La contraseña se actualizó correctamente.');
    }

    private function usableRecovery(int $recoveryId, string $token): ?PasswordRecoveryCode
    {
        $recovery = PasswordRecoveryCode::query()
            ->whereKey($recoveryId)
            ->whereNull('used_at')
            ->where('expires_at', '>', now())
            ->whereHas('user', fn ($query) => $query->where('is_active', true))
            ->first();

        return $recovery !== null && Hash::check($token, $recovery->code_hash) ? $recovery : null;
    }
}

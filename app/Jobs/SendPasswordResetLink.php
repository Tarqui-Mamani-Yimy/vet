<?php

namespace App\Jobs;

use App\Mail\PasswordResetLinkMail;
use App\Models\PasswordRecoveryCode;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class SendPasswordResetLink implements ShouldQueue
{
    use Queueable;

    public const TOKEN_LENGTH = 64;

    public function __construct(public readonly string $login) {}

    /**
     * Invalidate previous links and email a new single-use link valid for 15 minutes.
     */
    public function handle(): void
    {
        $user = User::query()->where('is_active', true)->matchingLogin($this->login)->first();

        if ($user === null) {
            return;
        }

        PasswordRecoveryCode::query()
            ->where('user_id', $user->id)
            ->whereNull('used_at')
            ->update(['used_at' => now(), 'updated_at' => now()]);

        $token = Str::random(self::TOKEN_LENGTH);
        $recovery = PasswordRecoveryCode::query()->create([
            'user_id' => $user->id,
            'code_hash' => Hash::make($token),
            'expires_at' => now()->addMinutes(15),
        ]);

        Mail::to($user->email)->send(new PasswordResetLinkMail(
            route('password.reset', ['recovery' => $recovery->id, 'token' => $token]),
        ));
    }
}

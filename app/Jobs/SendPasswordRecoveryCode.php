<?php

namespace App\Jobs;

use App\Mail\PasswordResetCodeMail;
use App\Models\PasswordRecoveryCode;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class SendPasswordRecoveryCode implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly string $login) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $user = User::query()
            ->where('is_active', true)
            ->where(fn ($query) => $query->where('username', $this->login)->orWhere('email', $this->login))
            ->first();

        if ($user === null) {
            return;
        }

        PasswordRecoveryCode::query()
            ->where('user_id', $user->id)
            ->whereNull('used_at')
            ->update(['used_at' => now(), 'updated_at' => now()]);

        $code = (string) random_int(100000, 999999);
        PasswordRecoveryCode::query()->create([
            'user_id' => $user->id,
            'code_hash' => Hash::make($code),
            'expires_at' => now()->addMinutes(15),
        ]);

        Mail::to($user->email)->send(new PasswordResetCodeMail($code));
    }
}

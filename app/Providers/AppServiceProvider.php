<?php

namespace App\Providers;

use App\Enums\AuditAction;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Symfony\Component\Mailer\Bridge\Brevo\Transport\BrevoTransportFactory;
use Symfony\Component\Mailer\Transport\Dsn;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Mail::extend('brevo', fn () => (new BrevoTransportFactory(
            client: $this->app->bound('brevo.http_client') ? $this->app->make('brevo.http_client') : null,
        ))->create(new Dsn('brevo+api', 'default', (string) config('services.brevo.key'))));

        RateLimiter::for('login', fn (Request $request): Limit => Limit::perMinute(5)
            ->by(Str::lower((string) $request->input('username')).'|'.$request->ip())
            ->response(fn (Request $request, array $headers): RedirectResponse => $this->throttledValidationResponse(
                $request,
                $headers,
                'username',
                true,
            )));

        RateLimiter::for('password-forgot', fn (Request $request): Limit => Limit::perMinute(3)
            ->by(Str::lower((string) $request->input('login')).'|'.$request->ip())
            ->response(fn (Request $request, array $headers): RedirectResponse => $this->throttledValidationResponse(
                $request,
                $headers,
                'login',
            )));

        RateLimiter::for('password-reset', fn (Request $request): Limit => Limit::perMinute(5)
            ->by(Str::lower((string) $request->input('login')).'|'.$request->ip())
            ->response(fn (Request $request, array $headers): RedirectResponse => $this->throttledValidationResponse(
                $request,
                $headers,
                'code',
            )));
    }

    /**
     * @param  array<string, string>  $headers
     */
    private function throttledValidationResponse(
        Request $request,
        array $headers,
        string $field,
        bool $auditLogin = false,
    ): RedirectResponse {
        if ($auditLogin) {
            $username = (string) $request->input('username');
            $user = User::query()->where('username', $username)->first();
            $this->app->make(AuditLogger::class)->log(
                $user,
                'auth',
                AuditAction::LoginFailed,
                'Intento de inicio de sesión bloqueado por límite de intentos.',
                newValues: ['username' => $username],
            );
        }

        $availableIn = (int) ($headers['Retry-After'] ?? 1);
        $response = back()->withErrors([
            $field => "Demasiados intentos. Intentá nuevamente en {$availableIn} segundos.",
        ]);
        $response->headers->add($headers);

        return $response;
    }
}

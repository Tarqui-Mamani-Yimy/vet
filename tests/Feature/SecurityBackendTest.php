<?php

namespace Tests\Feature;

use App\Enums\AuditAction;
use App\Enums\Role;
use App\Jobs\SendPasswordResetLink;
use App\Mail\PasswordResetLinkMail;
use App\Models\AuditLog;
use App\Models\PasswordRecoveryCode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;
use LogicException;
use Tests\TestCase;

class SecurityBackendTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_rejects_wrong_credentials_with_message_and_audit_entry(): void
    {
        $user = $this->makeUser();

        $this->post('/login', ['username' => $user->username, 'password' => 'wrong-password'])
            ->assertSessionHasErrors('username');
        $this->assertSame('Usuario o contraseña incorrectos', session('errors')->first('username'));

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $user->id,
            'module' => 'auth',
            'action' => 'login_failed',
        ]);
    }

    public function test_login_accepts_the_email_in_any_case_as_well_as_the_username(): void
    {
        $user = $this->makeUser(['email' => 'Doctora.Vet@Example.test']);

        $this->post('/login', ['username' => 'doctora.vet@example.TEST', 'password' => 'password123'])->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);
        $this->post('/logout');

        $this->post('/login', ['username' => $user->username, 'password' => 'password123'])->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);
    }

    public function test_login_prefers_the_username_when_it_equals_another_users_email(): void
    {
        $this->makeUser(['email' => 'Shared@Example.test', 'password' => 'emailpass1']);
        $usernameOwner = $this->makeUser(['username' => 'shared@example.test', 'password' => 'usernamepass1']);

        $this->post('/login', ['username' => 'shared@example.test', 'password' => 'usernamepass1'])->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($usernameOwner);
    }

    public function test_reset_link_with_an_oversized_id_or_malformed_token_is_not_found(): void
    {
        $this->get('/password/reset/99999999999999999999/'.str_repeat('a', 64))->assertNotFound();
        $this->get('/password/reset/1/short-token')->assertNotFound();
    }

    public function test_login_with_email_and_wrong_password_is_rejected_and_audited(): void
    {
        $user = $this->makeUser();

        $this->post('/login', ['username' => $user->email, 'password' => 'wrong-password'])
            ->assertSessionHasErrors(['username' => 'Usuario o contraseña incorrectos']);
        $this->assertGuest();
        $this->assertDatabaseHas('audit_logs', ['user_id' => $user->id, 'action' => 'login_failed']);
    }

    public function test_login_rejects_and_audits_deactivated_accounts(): void
    {
        $user = $this->makeUser(['is_active' => false]);

        $this->post('/login', ['username' => $user->username, 'password' => 'password123'])
            ->assertSessionHasErrors('username');
        $this->assertStringContainsString('comuníquese con el Administrador', session('errors')->first('username'));

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $user->id,
            'module' => 'auth',
            'action' => 'login_deactivated',
        ]);
    }

    public function test_admin_can_create_users_but_duplicate_username_is_rejected(): void
    {
        $admin = $this->makeUser(['role' => Role::Administrador]);
        $this->actingAs($admin)->post('/usuarios', [
            'name' => 'First User', 'username' => 'shared-name', 'email' => 'first@example.test',
            'role' => Role::Veterinario->value, 'password' => 'password123',
        ])->assertRedirect('/usuarios');

        $this->actingAs($admin)->post('/usuarios', [
            'name' => 'Second User', 'username' => 'shared-name', 'email' => 'second@example.test',
            'role' => Role::Recepcionista->value, 'password' => 'password123',
        ])->assertSessionHasErrors('username');
        $this->assertSame('El nombre de usuario ya existe. Ingrese otro.', session('errors')->first('username'));

        $this->assertDatabaseCount('users', 2);
    }

    public function test_non_admin_is_forbidden_from_users_and_audit_pages(): void
    {
        foreach ([Role::Veterinario, Role::Recepcionista] as $role) {
            $this->actingAs($this->makeUser(['role' => $role]));

            $this->get('/usuarios')->assertForbidden();
            $this->get('/bitacora')->assertForbidden();
        }
    }

    public function test_audit_entries_are_created_and_cannot_be_updated(): void
    {
        $admin = $this->makeUser(['role' => Role::Administrador]);
        $this->actingAs($admin)->post('/usuarios', [
            'name' => 'Audited User', 'username' => 'audited-user', 'email' => 'audited@example.test',
            'role' => Role::Veterinario->value, 'password' => 'password123',
        ])->assertRedirect('/usuarios');
        $log = AuditLog::query()->firstOrFail();

        $this->expectException(LogicException::class);
        $log->description = 'tampered';
        $log->save();
    }

    public function test_audit_entries_store_the_clinic_local_time(): void
    {
        $this->travelTo(Carbon::parse('2026-12-02 08:15:00', 'America/La_Paz'));
        $user = $this->makeUser();

        $this->post('/login', ['username' => $user->username, 'password' => 'password123']);

        $log = AuditLog::query()->where('action', 'login_succeeded')->firstOrFail();
        $this->assertSame('2026-12-02 08:15:00', $log->getRawOriginal('created_at'));
    }

    public function test_database_session_uses_the_application_timezone(): void
    {
        $this->assertSame('America/La_Paz', DB::selectOne('show timezone')->TimeZone);
    }

    public function test_audit_entries_cannot_be_deleted(): void
    {
        $log = AuditLog::query()->create([
            'module' => 'test', 'action' => 'created', 'description' => 'Immutable event',
        ]);

        $this->expectException(LogicException::class);
        $log->delete();
    }

    public function test_password_reset_link_is_hashed_opens_the_reset_page_expires_after_fifteen_minutes_and_is_single_use(): void
    {
        Mail::fake();
        $user = $this->makeUser();
        $this->post('/password/forgot', ['login' => $user->email])
            ->assertRedirect('/password/forgot')
            ->assertSessionHas('success', 'Si existe una cuenta activa, enviaremos un enlace de recuperación al correo registrado.');
        [$recoveryId, $token] = $this->sentResetLink($user);
        $this->assertSame(64, strlen($token));
        $this->assertDatabaseMissing('password_recovery_codes', ['code_hash' => $token]);

        $this->get("/password/reset/{$recoveryId}/{$token}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Auth/ResetPassword')->where('valid', true)->where('recovery', $recoveryId)->where('token', $token));

        $this->post('/password/reset', [
            'recovery' => $recoveryId, 'token' => $token, 'password' => 'newpass123', 'password_confirmation' => 'newpass123',
        ])->assertRedirect('/login')->assertSessionHas('success', 'La contraseña se actualizó correctamente.');
        $this->assertTrue(Hash::check('newpass123', $user->fresh()->password));
        $this->assertDatabaseHas('audit_logs', ['user_id' => $user->id, 'module' => 'auth', 'action' => 'password_reset']);

        $this->get("/password/reset/{$recoveryId}/{$token}")->assertOk()->assertInertia(fn (Assert $page) => $page->where('valid', false));
        $this->post('/password/reset', [
            'recovery' => $recoveryId, 'token' => $token, 'password' => 'otherpass123', 'password_confirmation' => 'otherpass123',
        ])->assertSessionHasErrors(['token' => 'El enlace es inválido o venció. Solicita uno nuevo.']);

        $this->post('/password/forgot', ['login' => $user->username]);
        [$newRecoveryId, $newToken] = $this->sentResetLink($user, $recoveryId);
        $this->travel(16)->minutes();
        $this->get("/password/reset/{$newRecoveryId}/{$newToken}")->assertInertia(fn (Assert $page) => $page->where('valid', false));
        $this->post('/password/reset', [
            'recovery' => $newRecoveryId, 'token' => $newToken, 'password' => 'lastpass123', 'password_confirmation' => 'lastpass123',
        ])->assertSessionHasErrors('token');
        $this->assertTrue(Hash::check('newpass123', $user->fresh()->password));
    }

    public function test_reset_link_page_rejects_a_wrong_token_without_exposing_it(): void
    {
        Mail::fake();
        $user = $this->makeUser();
        $this->post('/password/forgot', ['login' => $user->username]);
        [$recoveryId] = $this->sentResetLink($user);

        $this->get("/password/reset/{$recoveryId}/".str_repeat('a', 64))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('valid', false)->where('token', null)->where('recovery', null));
        $this->get('/password/reset/999999/'.str_repeat('a', 64))->assertOk()->assertInertia(fn (Assert $page) => $page->where('valid', false));
    }

    public function test_login_returns_a_spanish_validation_error_and_audits_a_sixth_attempt(): void
    {
        $user = $this->makeUser();

        foreach (range(1, 5) as $attempt) {
            $this->post('/login', ['username' => $user->username, 'password' => 'wrong-password']);
        }

        $response = $this->post('/login', ['username' => $user->username, 'password' => 'wrong-password']);
        $response->assertSessionHasErrors('username');
        $message = $response->getSession()->get('errors')->first('username');
        $this->assertMatchesRegularExpression(
            '/^Demasiados intentos\. Intentá nuevamente en \d+ segundos\.$/',
            $message,
        );
        preg_match('/en (\d+) segundos/', $message, $matches);
        $this->assertSame((int) $response->headers->get('Retry-After'), (int) $matches[1]);
        $this->assertSame(6, AuditLog::query()->where('user_id', $user->id)->where('action', 'login_failed')->count());
    }

    public function test_password_reset_returns_a_validation_error_after_five_attempts(): void
    {
        $user = $this->makeUser();
        $payload = [
            'recovery' => 1,
            'token' => str_repeat('a', 64),
            'password' => 'newpass123',
            'password_confirmation' => 'newpass123',
        ];

        foreach (range(1, 5) as $attempt) {
            $this->post('/password/reset', $payload);
        }

        $response = $this->post('/password/reset', $payload);
        $response->assertSessionHasErrors('token');
        $message = $response->getSession()->get('errors')->first('token');
        $this->assertMatchesRegularExpression(
            '/^Demasiados intentos\. Intentá nuevamente en \d+ segundos\.$/',
            $message,
        );
        preg_match('/en (\d+) segundos/', $message, $matches);
        $this->assertSame((int) $response->headers->get('Retry-After'), (int) $matches[1]);
    }

    public function test_five_wrong_tokens_invalidate_the_reset_link(): void
    {
        $user = $this->makeUser();
        $recovery = PasswordRecoveryCode::query()->create([
            'user_id' => $user->id,
            'code_hash' => Hash::make(str_repeat('b', 64)),
            'expires_at' => now()->addMinutes(15),
        ]);
        $payload = [
            'recovery' => $recovery->id,
            'token' => str_repeat('a', 64),
            'password' => 'newpass123',
            'password_confirmation' => 'newpass123',
        ];

        foreach (range(1, 5) as $attempt) {
            $this->post('/password/reset', $payload)->assertSessionHasErrors('token');
        }

        $this->assertNotNull($recovery->fresh()->used_at);
        $this->post('/password/reset', [...$payload, 'token' => str_repeat('b', 64)]);
        $this->assertFalse(Hash::check('newpass123', $user->fresh()->password));
    }

    public function test_forgot_password_dispatches_the_same_job_for_known_and_unknown_logins(): void
    {
        Queue::fake();
        $user = $this->makeUser();
        $message = 'Si existe una cuenta activa, enviaremos un enlace de recuperación al correo registrado.';

        $this->post('/password/forgot', ['login' => $user->username])->assertSessionHas('success', $message);
        $this->post('/password/forgot', ['login' => 'unknown-login'])->assertSessionHas('success', $message);

        Queue::assertPushed(SendPasswordResetLink::class, fn (SendPasswordResetLink $job): bool => $job->login === $user->username);
        Queue::assertPushed(SendPasswordResetLink::class, fn (SendPasswordResetLink $job): bool => $job->login === 'unknown-login');
    }

    public function test_forgot_password_is_throttled_after_three_requests(): void
    {
        $user = $this->makeUser();

        foreach (range(1, 3) as $attempt) {
            $this->post('/password/forgot', ['login' => $user->username]);
        }

        $response = $this->post('/password/forgot', ['login' => $user->username]);
        $response->assertSessionHasErrors('login');
        $this->assertStringStartsWith(
            'Demasiados intentos. Intentá nuevamente en ',
            $response->getSession()->get('errors')->first('login'),
        );
    }

    public function test_password_reset_job_hashes_the_token_and_emails_the_link_only_for_active_accounts(): void
    {
        Mail::fake();
        $this->freezeTime();
        $user = $this->makeUser();

        (new SendPasswordResetLink($user->email))->handle();

        $recoveryCode = PasswordRecoveryCode::query()->where('user_id', $user->id)->firstOrFail();
        [$recoveryId, $token] = $this->sentResetLink($user);
        $this->assertSame($recoveryCode->id, $recoveryId);
        $this->assertTrue(Hash::check($token, $recoveryCode->code_hash));
        $this->assertEqualsWithDelta(
            now()->addMinutes(15)->timestamp,
            $recoveryCode->expires_at->timestamp,
            1,
        );

        $inactiveUser = $this->makeUser(['is_active' => false]);
        (new SendPasswordResetLink($inactiveUser->username))->handle();
        (new SendPasswordResetLink('unknown-login'))->handle();

        Mail::assertSentTimes(PasswordResetLinkMail::class, 1);
        $this->assertDatabaseMissing('password_recovery_codes', ['user_id' => $inactiveUser->id]);
    }

    public function test_password_validation_enforces_rn14(): void
    {
        $user = $this->makeUser();

        $this->actingAs($user)->put('/profile/password', [
            'current_password' => 'password123', 'password' => 'abcdefgh',
            'password_confirmation' => 'abcdefgh',
        ])->assertSessionHasErrors('password');

        $this->actingAs($user->fresh())->put('/profile/password', [
            'current_password' => 'password123', 'password' => 'password456',
            'password_confirmation' => 'password456',
        ])->assertRedirect();
        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $user->id, 'module' => 'auth', 'action' => 'password_changed',
        ]);
    }

    public function test_retired_mockup_routes_no_longer_exist(): void
    {
        $administrator = $this->makeUser(['role' => Role::Administrador]);

        foreach (['/farmacia', '/facturacion', '/permisos'] as $path) {
            $this->actingAs($administrator)->get($path)->assertNotFound();
        }
    }

    public function test_authenticated_routes_require_login_and_forced_password_change_redirects(): void
    {
        foreach ([
            '/', '/dashboard', '/agenda', '/directorio', '/expediente', '/caja', '/tipo-cambio',
            '/catalogos', '/reportes', '/vacunas/pendientes',
        ] as $path) {
            $this->get($path)->assertRedirect('/login');
        }

        $user = $this->makeUser(['must_change_password' => true]);
        $this->actingAs($user)->get('/dashboard')->assertRedirect('/profile/password');
        $this->actingAs($user)->get('/profile/password')->assertInertia(fn (Assert $page) => $page->component('Profile/Password')
        );
    }

    public function test_admin_temporary_password_forces_change_and_successful_login_is_audited(): void
    {
        $admin = $this->makeUser(['role' => Role::Administrador]);
        $user = $this->makeUser(['username' => 'temp-user']);

        $this->actingAs($admin)->put("/usuarios/{$user->id}/password", ['password' => 'temporary123'])
            ->assertRedirect('/usuarios');
        $this->assertTrue($user->fresh()->must_change_password);

        $this->app['auth']->forgetGuards();

        $this->post('/login', ['username' => $user->username, 'password' => 'temporary123'])
            ->assertRedirect('/profile/password');
        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $user->id, 'module' => 'auth', 'action' => 'login_succeeded',
        ]);
    }

    public function test_successful_login_shares_the_frontend_auth_user_contract(): void
    {
        $user = $this->makeUser(['role' => Role::Veterinario]);

        $this->post('/login', ['username' => $user->username, 'password' => 'password123'])
            ->assertRedirect('/dashboard');
        $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('auth.user.id', $user->id)
            ->where('auth.user.name', $user->name)
            ->where('auth.user.username', $user->username)
            ->where('auth.user.email', $user->email)
            ->where('auth.user.role', 'veterinario')
            ->where('auth.user.role_label', 'Médico Veterinario')
            ->where('auth.user.must_change_password', false)
            ->has('flash.success')
            ->has('flash.error')
        );
    }

    public function test_admin_pages_match_the_frontend_integration_contract(): void
    {
        $admin = $this->makeUser(['role' => Role::Administrador]);

        $this->actingAs($admin)->get('/usuarios')->assertInertia(fn (Assert $page) => $page
            ->component('Usuarios')
            ->has('users.0', fn (Assert $user) => $user
                ->has('id')->has('name')->has('username')->has('email')->has('role')
                ->has('role_label')->has('is_active')->has('must_change_password')->has('created_at')
            )
            ->has('roles.0.value')->has('roles.0.label')
        );

        $this->get('/bitacora')->assertInertia(fn (Assert $page) => $page
            ->component('Bitacora')
            ->has('logs.data')
            ->has('filters.user_id')->has('filters.module')->has('filters.action')
            ->has('filters.from')->has('filters.to')->has('filters.failed_only')
            ->has('users')->has('modules')
        );
    }

    public function test_login_page_shows_only_the_configured_clinic_name(): void
    {
        config(['clinic.name' => 'Clínica Huellitas', 'clinic.nit' => '123456', 'clinic.address' => 'Calle 1']);

        $this->get('/login')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Auth/Login')
            ->where('clinicName', 'Clínica Huellitas')
            ->missing('clinic')
        );
    }

    public function test_audit_action_filter_offers_every_system_action_with_labels_and_filters_by_it(): void
    {
        $admin = $this->makeUser(['role' => Role::Administrador]);
        foreach ([['caja', 'cash_opened'], ['auth', 'login_failed']] as [$module, $action]) {
            AuditLog::query()->create(['user_id' => $admin->id, 'role' => 'administrador', 'module' => $module, 'action' => $action,
                'description' => 'Evento de prueba.', 'ip_address' => '127.0.0.1', 'created_at' => now()]);
        }

        $this->actingAs($admin)->get('/bitacora')->assertInertia(fn (Assert $page) => $page
            ->has('actions', count(AuditAction::cases()))
            ->where('actions', fn ($actions) => collect($actions)->contains(['value' => 'cash_opened', 'label' => 'Apertura de caja'])
                && collect($actions)->contains(['value' => 'activate', 'label' => 'Activación']))
        );

        $this->get('/bitacora?action=cash_opened')->assertInertia(fn (Assert $page) => $page
            ->has('logs.data', 1)
            ->where('logs.data.0.action', 'cash_opened')
            ->where('logs.data.0.action_label', 'Apertura de caja')
        );
    }

    /**
     * Extracts [recovery id, token] from the newest reset link mailed to the user.
     *
     * @return array{0: int, 1: string}
     */
    private function sentResetLink(User $user, ?int $exceptRecoveryId = null): array
    {
        $link = null;
        Mail::assertSent(PasswordResetLinkMail::class, function (PasswordResetLinkMail $mail) use ($user, $exceptRecoveryId, &$link): bool {
            if (! $mail->hasTo($user->email) || ! preg_match('#/password/reset/(\d+)/([A-Za-z0-9]+)$#', $mail->url, $matches) || (int) $matches[1] === $exceptRecoveryId) {
                return false;
            }
            $link = [(int) $matches[1], $matches[2]];

            return true;
        });

        return $link;
    }

    private function makeUser(array $attributes = []): User
    {
        return User::factory()->create([
            'username' => fake()->unique()->userName(),
            'role' => Role::Recepcionista,
            'is_active' => true,
            'must_change_password' => false,
            ...$attributes,
        ]);
    }
}

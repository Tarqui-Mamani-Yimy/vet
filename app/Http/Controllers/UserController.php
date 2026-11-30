<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Enums\Role;
use App\Models\User;
use App\Rules\PasswordMeetsRn14;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        $users = User::query()->orderBy('name')->get()->map(fn (User $user): array => [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role->value,
            'role_label' => $user->role->label(),
            'is_active' => $user->is_active,
            'must_change_password' => $user->must_change_password,
            'created_at' => $user->created_at?->toISOString(),
        ])->all();

        return Inertia::render('Usuarios', [
            'users' => $users,
            'roles' => array_map(fn (Role $role): array => ['value' => $role->value, 'label' => $role->label()], Role::cases()),
        ]);
    }

    public function store(Request $request, AuditLogger $auditLogger): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', 'unique:users,username'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::enum(Role::class)],
            'password' => ['required', 'string', new PasswordMeetsRn14],
        ], [
            'username.unique' => 'El nombre de usuario ya existe. Ingrese otro.',
            'email.unique' => 'El correo electrónico ya está registrado.',
        ]);
        $user = User::query()->create([
            ...$validated,
            'is_active' => true,
            'must_change_password' => false,
        ]);
        unset($validated['password']);
        $auditLogger->log($request->user(), 'users', AuditAction::Created, 'Usuario creado.', newValues: $validated);

        return redirect()->route('usuarios')->with('success', 'El usuario se creó correctamente.');
    }

    public function update(Request $request, User $user, AuditLogger $auditLogger): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', Rule::unique('users', 'username')->ignore($user->id)],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', Rule::enum(Role::class)],
        ], [
            'username.unique' => 'El nombre de usuario ya existe. Ingrese otro.',
            'email.unique' => 'El correo electrónico ya está registrado.',
        ]);
        $oldValues = $user->only(['name', 'username', 'email', 'role']);
        $user->update($validated);
        $newValues = $user->only(['name', 'username', 'email', 'role']);
        $auditLogger->log($request->user(), 'users', AuditAction::Updated, 'Usuario actualizado.', $oldValues, $newValues);

        return redirect()->route('usuarios')->with('success', 'El usuario se actualizó correctamente.');
    }

    public function updateStatus(Request $request, User $user, AuditLogger $auditLogger): RedirectResponse
    {
        $validated = $request->validate(['is_active' => ['required', 'boolean']]);
        $oldValues = ['is_active' => $user->is_active];
        $user->update($validated);
        $auditLogger->log($request->user(), 'users', AuditAction::StatusChanged, 'Estado de usuario actualizado.', $oldValues, [
            'is_active' => $user->is_active,
        ]);

        return redirect()->route('usuarios')->with('success', 'El estado del usuario se actualizó correctamente.');
    }

    public function resetPassword(Request $request, User $user, AuditLogger $auditLogger): RedirectResponse
    {
        $validated = $request->validate([
            'password' => ['required', 'string', new PasswordMeetsRn14],
        ]);
        $user->forceFill(['password' => $validated['password'], 'must_change_password' => true])->save();
        $auditLogger->log($request->user(), 'users', AuditAction::TemporaryPasswordAssigned, 'Contraseña temporal asignada.', newValues: [
            'user_id' => $user->id,
            'must_change_password' => true,
        ]);

        return redirect()->route('usuarios')->with('success', 'Se asignó una contraseña temporal.');
    }
}

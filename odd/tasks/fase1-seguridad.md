# Phase 1 — Security, users and audit log (UC-01, UC-02, UC-22, UC-30)
Objective: replace the mock login/users/audit-log with a real Laravel backend and wire the Inertia frontend to it. Source of truth: `requisitos.md` (latest content wins).
Branch: none (directory is not a git repository yet). Delivery: ask-on-risk. Test runner: `php artisan test --compact` (SQLite :memory: via phpunit.xml).

## Specs

S1 (UC-01, RF-01, RU-SIS-01/02) — Login with username + password. Account must be active. Messages, verbatim from requisitos.md:
- wrong credentials: "Usuario o contraseña incorrectos" — failed attempt is recorded in the audit log.
- deactivated account: reject and tell the user to contact the Administrator ("indica comunicarse con el Administrador") — attempt recorded in the audit log.
- After login the menu only shows options for the user's role.

S2 (UC-02, RF-02, RU-ADM-01/02) — Administrator creates users (nombre, usuario, correo, rol, contraseña inicial), edits them, changes role, activates/deactivates. Username must be unique: "El sistema detecta que el nombre de usuario ya existe" → reject and ask for another. Role changes take effect immediately. Roles: Administrador, Médico Veterinario, Recepcionista.

S3 (UC-22, RF-22, RU-ADM-06, RU-SIS-03) — Audit log: "Bitácora con usuario, fecha, hora, módulo y acción realizada, sin posibilidad de edición." Filters by user, module, action and date range; shows date/time, user, role, module, action, old and new values. "Accesos fallidos" view lists failed and deactivated-account attempts. Empty state: "No se registraron eventos con los criterios especificados".

S4 (UC-30, RU-SIS-08, RN-14) — "La contraseña debe tener al menos 8 caracteres, con letras y números; el código de recuperación es de un solo uso y vence a los 15 minutos."
- Forgot password: user enters username or registered email → one-time code emailed → user enters code + new password twice → password updated, audit logged, back to login.
- Change from profile: current password + new password twice.
- Admin reset: admin assigns a temporary password from user management; "El sistema obliga al usuario a cambiarla en su siguiente inicio de sesión."
- Invalid, used or >15 min code is rejected and a new one can be requested.

S5 — Every existing app route (dashboard, agenda, directorio, expediente, farmacia, facturacion, catalogos, reportes, permisos) requires login. `/usuarios` and `/bitacora` are Administrator-only (403 otherwise).

### Integration contract (Codex backend ⇄ Copilot frontend)
- Role enum values: `administrador`, `veterinario`, `recepcionista` (labels: "Administrador", "Médico Veterinario", "Recepcionista").
- Shared Inertia props (HandleInertiaRequests): `auth.user` = `{ id, name, username, email, role, role_label, must_change_password } | null`; `flash` = `{ success: string|null, error: string|null }`.
- Routes / pages:
  - `GET /login` → `Auth/Login` (guest). `POST /login` `{ username, password, remember }` → redirect `/dashboard`; errors on key `username`.
  - `POST /logout` → `/login`.
  - `GET /password/forgot` → `Auth/ForgotPassword`. `POST /password/forgot` `{ login }` → redirect `/password/reset?login=...` with flash.success (same message whether or not the account exists).
  - `GET /password/reset` → `Auth/ResetPassword` props `{ login }`. `POST /password/reset` `{ login, code, password, password_confirmation }` → `/login` with flash.success; errors on `code` / `password`.
  - `GET /profile/password` → `Profile/Password`. `PUT /profile/password` `{ current_password, password, password_confirmation }`. When `must_change_password` is true, every other authenticated route redirects here.
  - `GET /usuarios` → `Usuarios` props `{ users: [{ id, name, username, email, role, role_label, is_active, must_change_password, created_at }], roles: [{ value, label }] }`. `POST /usuarios` `{ name, username, email, role, password }`. `PUT /usuarios/{user}` `{ name, username, email, role }`. `PATCH /usuarios/{user}/status` `{ is_active }`. `PUT /usuarios/{user}/password` `{ password }` (temporary, sets must_change_password).
  - `GET /bitacora` → `Bitacora` props `{ logs: paginator<{ id, created_at, user: { id, name, username } | null, role, module, action, description, old_values, new_values, ip_address }>, filters: { user_id, module, action, from, to, failed_only }, users: [{ id, name }], modules: string[] }`.
- UI copy is Spanish (RU-SIS-06); code identifiers and comments in English.

## Tasks
- [x] T1 (Codex; 14/14 tests on Postgres proyday_test after T3 fixes) — S1–S5 backend: Role enum, users columns (username, role, is_active, must_change_password), audit_logs (append-only) + logger service, auth/password/users/audit controllers, role middleware, routes, seeders (one user per role), feature tests. Route: delegated to Codex via herdr (writer reason: parallel unit with T2, disjoint surfaces). Surface: app/**, database/**, routes/**, tests/**, config/**, bootstrap/app.php, resources/views/** (mail only).
- [x] T2 (Copilot; npm run build passes, all rendered pages exist) — S1–S5 frontend: Login/Forgot/Reset/Profile pages, Usuarios and Bitacora wired to real props, Sidebar filtered by `auth.user.role`, logout. Route: delegated to Copilot via herdr. Surface: resources/js/**.
- [x] T3 (20/20 tests, 170 assertions; build OK; independent verification done) — Integration check: full test suite + `npm run build` + manual smoke. Route: inline (Claude).

## Log
L1 (2026-11-08, user, verbatim): "si, es que hubo un cambio reciente en la documentacion del proyecto, lo ultimo que se ve en "requisitos.md", es lo ultimo, y luego arranquemos con el proyecto ademas, recuerda que la comunicacion debe de ser via HerdrCLI"
L2: Fixed requisitos.md codification counts (VET 14, REC 12, SIS 8) and UC-18 title typo. Backup in scratchpad.
L3: Local Postgres (port 5433, user proyday) rejects password auth — tests run on SQLite :memory:, so not a blocker for T1; real DB pending user fix.
L5 (2026-11-08, user, verbatim): "para la base de datos, podriamos iniciar un contenedor con la base de datos, en donde solo sera para uso local" → database/compose.yml rewritten: container proyday-db, postgres:17-alpine, 127.0.0.1:5434, db/user proyday, password secret. Running and healthy. .env DB_PORT still 5433 (edit denied) — needs 5434.
L6: T3 — no pdo_sqlite in local PHP, so tests run with env override against proyday_test in proyday-db (DB_CONNECTION=pgsql DB_PORT=5434 DB_DATABASE=proyday_test). Fixed: published config/inertia.php with pages path js/Pages (Linux case); test forgot to drop admin session before login (added forgetGuards). Result 14/14, 139 assertions; npm run build OK; pint OK. Tech debt: frontend permissions.ts still uses legacy role 'admin' mapped from 'administrador'.
L4: Roles assigned by Claude: Claude orchestrates/specs/review, Codex backend, Copilot frontend.
L7: Independent verification (Copilot, read-only): advisory timing leak in /password/forgot; missing throttling confirmed by Claude as blocker (6-digit code brute force). One correction batch by Codex: named rate limiters login 5/min, forgot 3/min, reset 5/min; codes invalidated after 5 wrong attempts; recovery moved to queued job SendPasswordRecoveryCode dispatched for every login. Recheck: 20/20 tests, throttle middleware on the 3 routes, sendCode only dispatches. Phase 1 closed. Note: recovery mail needs a queue worker (QUEUE_CONNECTION=database).

# Phase 2 — Owners, patients, search, appointments and waiting queue (UC-03..07, UC-23)
Objective: real backend + wired frontend for the reception workflow. Source of truth: `requisitos.md` (UC-03, UC-04, UC-05, UC-06, UC-07, UC-23; RN-01, RN-02, RN-05, RN-08). Builds on Phase 1 (`odd/tasks/fase1-seguridad.md`: Role enum, AuditLogger, role middleware, shared props).
Branch: none (not a git repo). Test runner: `DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5434 DB_DATABASE=proyday_test DB_USERNAME=proyday DB_PASSWORD=secret php artisan test --compact`.

## Specs

S1 (UC-03, RU-REC-01/04, RN-02) — Owners: register "CI, nombres, apellidos, teléfono, dirección y correo". "El número de CI de cada propietario debe ser único e irrepetible." On duplicate CI: "El sistema rechaza el registro y muestra el propietario existente." Edits are recorded in the audit log ("registra en la bitácora"). After creating, the UI offers to register a pet.

S2 (UC-04, RU-REC-02/04/10, RN-01) — Pets: "nombre, especie, raza, sexo, fecha de nacimiento, color, señas particulares y esterilización". "Toda mascota debe estar vinculada a un único propietario registrado en el sistema." Creating a pet also creates its empty clinical record (`medical_records`, one per pet). Transfer: "El sistema actualiza el vínculo conservando la historia clínica." Without owner: "El sistema impide el registro (RN-01) y solicita seleccionar o registrar un propietario."

S3 (UC-05, RU-REC-03) — Search by CI, owner name, pet name or phone, "mostrando resultados mientras se escribe" (target < 3 s). Pet results include the owner's name "para diferenciarlas". Empty: "No se encontraron registros" + offer to register a new owner.

S4 (UC-06, RU-REC-05/06, RN-05, RN-08) — Appointments: patient, vet, date, time, reason → status "Programada". "No se pueden asignar dos citas al mismo médico veterinario en la misma fecha y hora." On conflict: "El sistema rechaza la cita y muestra los horarios disponibles." Reschedule re-validates; cancel requires a reason ("pasa a estado 'Cancelada' con el motivo registrado").

S5 (UC-07, RU-REC-07, RU-VET-10) — "Registrar Llegada": appointment → "En Espera" with arrival time, shown in the assigned vet's queue ordered by arrival. Walk-in ("Atención sin cita"): patient added at the end of the chosen vet's queue. Vet sees "Lista de pacientes asignados ordenada por hora de cita o de llegada."

S6 (UC-23, RN-08) — "Un paciente en estado 'Fallecido' o 'Baja' no puede recibir nuevas citas, consultas ni vacunas." Vet registers death (date + cause, with confirmation); vet or receptionist registers "Baja" with reason. "El sistema cambia el estado del paciente y cancela sus citas programadas (RN-08)." History is preserved.

S7 — Audit log entries (AuditLogger, module names `propietarios`, `mascotas`, `citas`) for owner create/update, pet create/update/transfer/status change, appointment create/reschedule/cancel/arrival.

S8 (tech debt from Phase 1) — Frontend uses the backend role values (`administrador`, `veterinario`, `recepcionista`) directly; remove the legacy `admin` mapping in `resources/js/auth/permissions.ts` and mock role data.

### Assumptions (confirm with the user if wrong)
- A1: Appointments use 30-minute slots aligned to :00/:30, clinic hours 08:00–18:00. RN-05 conflict = same vet, same date and slot, existing appointment not "Cancelada".
- A2: Access — Owners/pets/appointments/arrival/walk-in: `recepcionista` and `administrador`. Search, owner detail and agenda read: all roles. Queue: all roles; a vet defaults to their own queue. Death: `veterinario` only. "Baja": `veterinario` or `recepcionista`.
- A3: Appointment statuses: `programada`, `en_espera`, `cancelada`, `atendida` (`atendida` is set in a later phase). Pet statuses: `activo`, `fallecido`, `baja`.

### Integration contract (Codex backend ⇄ Copilot frontend)
- Enums: `App\Enums\PetStatus` (activo/fallecido/baja), `App\Enums\AppointmentStatus` (programada/en_espera/cancelada/atendida), `App\Enums\Species` (canino/felino/ave/roedor/reptil/otro), `App\Enums\Sex` (macho/hembra). Each exposes `label()` in Spanish; props send `{ value, label }` lists.
- Shared props addition: `flash.existing_owner_id: number|null` (set when a duplicate CI is rejected).
- Types sent to the frontend:
  - `Owner` = `{ id, ci, first_name, last_name, full_name, phone, address, email, pets_count }`
  - `Pet` = `{ id, owner_id, name, species, species_label, breed, sex, sex_label, birth_date, age_label, color, distinguishing_marks, is_sterilized, status, status_label, status_reason, status_date }`
  - `Appointment` = `{ id, pet: { id, name, species_label, status }, owner: { id, full_name, phone }, vet: { id, name }, scheduled_date, scheduled_time, reason, status, status_label, arrived_at, is_walk_in, cancellation_reason }`
- Routes / pages:
  - `GET /buscar?q=` (name `search`) → JSON `{ owners: [{ id, ci, full_name, phone, pets_count }], pets: [{ id, name, species_label, status, owner: { id, full_name } }] }`, min 2 chars, max 10 each.
  - `GET /directorio?q=` → `Directorio` props `{ owners: paginator<Owner>, filters: { q }, species: Option[], sexes: Option[] }`.
  - `POST /propietarios` `{ ci, first_name, last_name, phone, address, email }` → redirect `/propietarios/{id}` with flash.success; duplicate CI → error on `ci` "El CI ya pertenece a otro propietario." + `flash.existing_owner_id`.
  - `GET /propietarios/{owner}` → `Propietarios/Show` props `{ owner: Owner, pets: Pet[], species: Option[], sexes: Option[] }`.
  - `PUT /propietarios/{owner}` same fields.
  - `POST /propietarios/{owner}/mascotas` `{ name, species, breed, sex, birth_date, color, distinguishing_marks, is_sterilized }`.
  - `PUT /mascotas/{pet}` same fields.
  - `POST /mascotas/{pet}/transferir` `{ owner_id }`.
  - `POST /mascotas/{pet}/estado` `{ status: 'fallecido'|'baja', date, reason }`.
  - `GET /agenda?date=&vet_id=` → `Agenda` props `{ appointments: Appointment[], vets: [{ id, name }], filters: { date, vet_id }, slots: string[] }`.
  - `GET /citas/horarios-disponibles?vet_id=&date=` (name `appointments.available-slots`) → JSON `{ slots: ['08:00', ...] }`.
  - `POST /citas` `{ pet_id, vet_id, date, time, reason }`; conflict → error on `time` "El veterinario ya tiene una cita en ese horario."; dead/baja pet → error on `pet_id` "El paciente está registrado como fallecido o dado de baja y no puede recibir nuevas citas."
  - `PUT /citas/{appointment}` `{ vet_id, date, time }` (reschedule, same validations).
  - `POST /citas/{appointment}/cancelar` `{ reason }`.
  - `POST /citas/{appointment}/llegada` → status `en_espera`, `arrived_at = now`.
  - `POST /atencion-sin-cita` `{ pet_id, vet_id, reason }` → walk-in in `en_espera`.
  - `GET /cola?vet_id=` → `Cola` props `{ queue: (Appointment & { position })[], vets: [{ id, name }], filters: { vet_id } }`, ordered by `arrived_at`.
- UI copy in Spanish; identifiers/comments in English.

## Tasks
- [x] T1 (Codex; 39/39 tests, 303 assertions after correction batch) — S1–S7 backend: enums, migrations (owners, pets, medical_records, appointments), models, factories, demo seeders, form requests, policies/role middleware per A2, controllers, AuditLogger calls, feature tests. Route: delegated to Codex via herdr (parallel unit with T2, disjoint surfaces). Surface: app/**, database/**, routes/web.php, tests/Feature/**.
- [x] T2 (Copilot; build OK) — S1–S6, S8 frontend: Directorio (list + live search), Propietarios/Show (owner + pets, add/edit/transfer/status), Agenda (day view, create/reschedule/cancel/arrival/walk-in, available slots on conflict), new Cola page + sidebar entry, remove legacy role mapping. Route: delegated to Copilot via herdr. Surface: resources/js/**.
- [x] T3 — Integration: suite + build + pages-exist check + migrate on dev DB. Inline (Claude).

## Log
L1 (2026-11-08, user, verbatim): "vamos con el siguiente"
L2: Phase chosen by Claude following requisitos.md traceability matrix (Propietarios y Pacientes, Citas y Atención) since the clinical record depends on patients and queue.
L3: T3 — suite 35/35 + build OK; dev DB migrated+seeded. Claude fixed: Propietarios/Show openPet() never opened create modal (setPetModal(pet ?? null)); Agenda arrival button ignored errors (added onError alert).
L4: Independent verification (Copilot, read-only): RN-05 concurrency, RN-08, A2, CI update, transfer, SQLi OK. Findings fixed by Codex in one batch: reschedule/cancel only programada; arrival only today's programada; no past slots/times; LIKE wildcards escaped. Recheck 39/39, 303 assertions. Note: local PHP lacks intl extension (Copilot's run hit Class "Locale" not found). Phase 2 closed. A1–A3 still pending user confirmation.

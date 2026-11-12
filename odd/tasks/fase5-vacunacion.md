# Phase 5 — Vaccination and deworming: catalog, applications, next dose, alerts, pending list, card/certificate (UC-15, UC-16, UC-17, UC-24, UC-18 vaccines part)
Objective: real backend + wired frontend for vaccination. Source of truth: `requisitos.md` (UC-15, UC-16, UC-17, UC-18, UC-24; RU-VET-06/07/13, RU-REC-08, RU-ADM-03; RN-03, RN-06, RN-08). Builds on Phases 3–4 (`Expediente/Show`, `Catalogos` medications tab, `App\Support\OwnerPetData`, `App\Enums\Species`, AuditLogger, printable `Recetas/Show` pattern, `config/clinic.php`).
Branch: `feat/fase5-vacunacion` (local git only, never push). Test runner: `DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5434 DB_DATABASE=proyday_test DB_USERNAME=proyday DB_PASSWORD=secret php artisan test --compact`. Delegation via HerdrCLI: Codex `wE:p8` backend, agy `wE:p9` frontend.

## Specs

S1 (UC-18, RU-ADM-03) — Vaccine/antiparasitic catalog (Administrador): "Para vacunas ingresa nombre, laboratorio, especie, número de dosis e intervalo en días." "El sistema valida los datos numéricos." E1: "El sistema detecta valores negativos o vacíos en intervalos o dosis." → "El sistema impide guardar." Deactivate: "El sistema deja de mostrarlo para nuevas prescripciones sin afectar el historial."

S2 (UC-15, RU-VET-06, RN-03, RN-06, RN-08) — Apply: "Cada aplicación guarda vacuna, lote, fecha, médico y fecha calculada del refuerzo." Species check: "solo se pueden aplicar vacunas compatibles con la especie del paciente"; E1 → "El sistema rechaza el registro (RN-06)." "Un paciente en estado 'Fallecido' o 'Baja' no puede recibir nuevas citas, consultas ni vacunas." Only veterinario. Alt A: "Si la vacuna no requiere refuerzo, el sistema registra el esquema como completo."

S3 (UC-16, RN-06) — Next dose: "La fecha de la próxima dosis se calcula según el intervalo definido para la vacuna" ("suma el intervalo a la fecha de aplicación"). Alt A: "El Médico modifica la fecha sugerida por criterio clínico y el sistema guarda la fecha indicada." E1: "El sistema detecta que la vacuna no tiene intervalo registrado." → "El sistema solicita ingresar la fecha manualmente y notifica al Administrador."

S4 (UC-08 step 5, RU-VET-07) — Alerts: "Indicador visible en la ficha cuando existen dosis pendientes o vencidas." Vaccines section in `Expediente/Show` (replaces the Phase 3 placeholder), chronological.

S5 (UC-17, RU-REC-08, RN-08) — Pending list: "Lista filtrable por rango de fechas con datos de contacto del propietario"; filter by date range or species; "El usuario selecciona un paciente para agendar una cita (UC-06)." Empty: "No existen vacunas pendientes en el periodo seleccionado".

S6 (UC-24, RU-VET-13) — Card: "Documento imprimible con el historial de vacunas aplicadas y próximas dosis." Opened by the vet from the clinical record or by the receptionist from the patient (UC-05). Alt A: certificate for one application ("por ejemplo, antirrábica"). E1: "El paciente no registra vacunas aplicadas".

S7 — Audit (AuditLogger): module `catalogo` for vaccine create/update/status; module `historia_clinica` for `vaccination_applied` and `vaccine_interval_missing` (the "notifica al Administrador" record, visible in Bitácora).

### Assumptions (confirm with the user if wrong)
- A1: Catalog fields: `name`, `laboratory`, `product_type` (`vacuna` / `antiparasitario`), `species` (one or more `App\Enums\Species` values), `doses_count` (int ≥ 1, doses in the initial scheme), `interval_days` (nullable int ≥ 1), `requires_booster` (bool: periodic booster after the scheme, e.g. yearly rabies), `is_active`.
- A2: Dose number = previous applications of the same vaccine for the pet + 1. Next dose needed when dose number < `doses_count` or `requires_booster`; otherwise the scheme is complete and `next_dose_date` is null. When needed and `interval_days` is null, `next_dose_date` is required from the vet (E1) and a `vaccine_interval_missing` audit entry is written — no separate notification system exists yet.
- A3: Alert status uses only the latest application of each vaccine per pet: `vencida` when `next_dose_date` < today, `proxima` when within the next 30 days. Dead/baja pets never appear in alerts or the pending list.
- A4: Application fields: `vaccine_id`, `consultation_id` (optional, same pet), `lot_number` (required), `applied_at` (date, not in the future), `dose_number`, `next_dose_date` (nullable, > `applied_at`), `scheme_complete`, `vet_id`, `notes` (optional). Applications are immutable.
- A5: Access — catalog CRUD `administrador`; apply `veterinario`; pending list, card and certificate: all roles. Pending list default range: overdue + next 30 days.

### Integration contract (Codex backend ⇄ agy frontend)
- Enums: `App\Enums\ProductType` (vacuna "Vacuna", antiparasitario "Antiparasitario"), `App\Enums\VaccineAlertStatus` (vencida "Vencida", proxima "Próxima"). `{ value, label }` option lists.
- Types:
  - `Vaccine` = `{ id, name, laboratory, product_type, product_type_label, species: string[], species_labels: string[], doses_count, interval_days, requires_booster, is_active }`
  - `VaccineApplication` = `{ id, vaccine: { id, name, product_type, product_type_label }, consultation_id, lot_number, applied_at, dose_number, next_dose_date, scheme_complete, notes, vet: { id, name }, created_at, certificate_url }`
  - `VaccineAlert` = `{ vaccine_id, vaccine_name, next_dose_date, status, status_label, days }` (`days` negative when overdue)
- Routes / pages:
  - `GET /catalogos` adds props `vaccines: Vaccine[]`, `productTypes: Option[]`, `species: Option[]`.
  - `POST /catalogos/vacunas`, `PUT /catalogos/vacunas/{vaccine}` (A1 fields except is_active), `POST /catalogos/vacunas/{vaccine}/estado` `{ is_active }` (administrador).
  - `Expediente/Show` adds props `vaccines: Vaccine[]` (active and compatible with the pet's species), `vaccinations: VaccineApplication[]` (newest first), `vaccineAlerts: VaccineAlert[]`, `vaccinationCardUrl`.
  - `GET /mascotas/{pet}/vacunas/proxima-dosis?vaccine_id=&applied_at=` (name `vaccinations.next-dose`, veterinario) → JSON `{ dose_number, next_dose_date, scheme_complete, requires_manual_date, message }`; interval missing → `requires_manual_date: true`, `message` "La vacuna no tiene intervalo registrado. Ingrese la fecha de la próxima dosis manualmente."
  - `POST /mascotas/{pet}/vacunas` (name `vaccinations.store`, veterinario) `{ vaccine_id, consultation_id?, lot_number, applied_at, next_dose_date?, notes? }`; incompatible species → error on `vaccine_id` "La vacuna no es compatible con la especie del paciente."; dead/baja → error on `pet_id` "El paciente está registrado como fallecido o dado de baja y no puede recibir nuevas vacunas."; manual date missing when required → error on `next_dose_date` "Ingrese la fecha de la próxima dosis."
  - `GET /vacunas/pendientes?from=&to=&species=` (name `vaccinations.pending`, all roles) → `Vacunas/Pendientes` props `{ items: [{ pet: { id, name, species_label }, owner: { id, full_name, phone, email }, vaccine_name, next_dose_date, status, status_label, days }], filters: { from, to, species }, species: Option[] }`, ordered by `next_dose_date`.
  - `GET /mascotas/{pet}/carnet-vacunas` (name `vaccinations.card`, all roles) → `Vacunas/Carnet` props `{ clinic, pet: Pet, owner: Owner, applications: VaccineApplication[], message }` (`message` = "El paciente no registra vacunas aplicadas" when empty).
  - `GET /vacunas/{application}/certificado` (name `vaccinations.certificate`, all roles) → `Vacunas/Certificado` props `{ clinic, pet, owner, application: VaccineApplication, issued_at }`.
- UI copy in Spanish; identifiers/comments in English.

## Tasks
- [x] T1 (Codex; 84/84 tests, 867 assertions) — S1–S7 backend: enums, migrations (vaccines, vaccine_applications), models, factories, demo seeder (~6 vaccines/antiparasitics for canino/felino), NextDoseCalculator + VaccineAlertService, form requests, controllers, routes, audit, feature tests. Route: delegated to Codex via herdr (parallel unit with T2). Surface: app/**, database/**, routes/web.php, tests/**.
- [x] T2 (agy; build OK) — S1–S6 frontend: `Catalogos` vaccines tab, `Expediente/Show` vaccines section + alert badge + "Registrar vacuna" form (next-dose suggestion, manual date when required, override), `Vacunas/Pendientes` page + sidebar entry (with "Agendar cita" link to Agenda), printable `Vacunas/Carnet` and `Vacunas/Certificado`, "Carnet de vacunación" link from `Propietarios/Show` pets and `Expediente/Show`. Route: delegated to agy via herdr. Surface: resources/js/**.
- [x] T3 (suite 84/84, build OK, dev DB migrated+seeded, independent verification: no blockers) — Integration: suite + build + migrate/seed dev DB + contract spot check + schema check + independent verification + commit. Inline (Claude).

## Log
L1 (2026-11-12, user, verbatim): "vamos con la siguiente fase entonces"
L2: Phase order per requisitos.md traceability matrix: Vacunación → Caja y tipo de cambio → Reportes (Reportes last because it consumes the others' data).
L3: T1 Codex: 84/84 tests, 867 assertions; no earlier migrations touched, only legit nullable columns. T2 agy: Catalogos vaccines tab, Expediente/Show vaccines + alerts + apply form, Vacunas/Pendientes (+sidebar), Carnet, Certificado, Propietarios link; build OK. Claude integration: suite 84/84, build OK, routes match frontend URLs. Independent read-only verification launched on agy.
L4: Independent verification (agy): S1–S7 pass, no blockers; advisories informational only. Parent spot check: 11 vaccination tests cover every listed rule. Dev DB migrated, 6 vaccines seeded. Phase 5 closed. A1–A5 pending user confirmation.

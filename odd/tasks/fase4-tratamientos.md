# Phase 4 — Treatments: medication catalog, prescription, dose calculation, allergy check, prescriptions (UC-11, UC-12, UC-13, UC-14, UC-18 medications part)
Objective: real backend + wired frontend for prescribing. Source of truth: `requisitos.md` (UC-11..14, UC-18; RU-VET-04/05/09, RU-ADM-04/10; RN-03, RN-04, RN-07, RN-09). Builds on Phase 3 (`odd/tasks/fase3-historia-clinica.md`: Consultation open/closed, BackgroundEntry `alergia`, `Expediente/Show`, `App\Support\OwnerPetData`, AuditLogger).
Branch: `feat/fase4-tratamientos` (local git only, never push). Test runner: `DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5434 DB_DATABASE=proyday_test DB_USERNAME=proyday DB_PASSWORD=secret php artisan test --compact`. Delegation via HerdrCLI: Codex `wE:p8` backend, agy `wE:p9` frontend.

## Specs

S1 (UC-18, RU-ADM-04) — Medication catalog (Administrador): "principio activo, presentación, concentración y dosis mg/kg mínima y máxima". "El sistema valida los datos numéricos." E1: "El sistema detecta valores negativos o vacíos en intervalos o dosis." → "El sistema impide guardar." Deactivate: "El sistema deja de mostrarlo para nuevas prescripciones sin afectar el historial." Vaccines part of UC-18 is out of scope (Vaccination phase).

S2 (UC-11, RU-VET-04, RN-03) — Prescribe: "indicando medicamento, dosis, vía de administración, frecuencia y duración". "El tratamiento queda registrado en la historia clínica y vinculado a la consulta." Precondition: "Debe existir una consulta abierta del paciente." Only veterinario.

S3 (UC-11 alt A) — Off-catalog: "El Médico ingresa manualmente el nombre del medicamento y la dosis." → "El sistema guarda el tratamiento sin cálculo automático y lo indica en el registro."

S4 (UC-12, RU-VET-05, RN-09) — Dose: "El sistema sugiere la dosis en mg y en ml según la dosis mg/kg del catálogo y el peso registrado." mg = "peso × dosis mg/kg"; ml "según la concentración". Range: "Si el catálogo define dosis mínima y máxima, el sistema muestra el rango calculado para que el Médico elija." Weight comes from the current consultation. E1: "El sistema interrumpe el cálculo y solicita registrar el peso (RN-09)." The vet "confirma o ajusta la dosis".

S5 (UC-13, RN-07) — Allergy check against the patient's registered allergies by active ingredient. Match → "El sistema muestra una advertencia y solo permite continuar con la confirmación explícita del Médico (RN-07)" and "registra en la bitácora si el Médico decide continuar". No allergies → "continúa sin advertencias."

S6 (UC-14, RU-VET-09, RU-ADM-10) — Prescription: "Receta con datos de la clínica, paciente, propietario, medicamentos e indicaciones." Preview then print/download as PDF. E1: "El sistema detecta que falta la dosis o la frecuencia." → "El sistema impide generar la receta." Reprint (alt A): "El Recepcionista busca al paciente (UC-05) y reimprime una receta emitida desde el listado de recetas, sin acceder al detalle de la historia clínica."

S7 (UC-08 completion) — Treatments appear in the clinical record: in each consultation detail and in a "Tratamientos" section of `Expediente/Show` (replaces Phase 3 placeholder), chronological.

S8 — Audit (AuditLogger): module `catalogo` for medication create/update/deactivate; module `historia_clinica` for treatment create (`treatment_created`) and allergy override (`allergy_override`, with medication and matched allergy).

### Assumptions (confirm with the user if wrong)
- A1: Medication fields: `active_ingredient`, `commercial_name` (optional), `presentation` (text, e.g. "Suspensión oral", "Tabletas"), `concentration` (decimal > 0) + `concentration_unit` (`mg_ml` or `mg_unidad`), `dose_min_mg_kg` and `dose_max_mg_kg` (> 0, max ≥ min), `is_active`. ml is computed only for `mg_ml`; for `mg_unidad` the suggestion is in units (tablets) instead of ml.
- A2: Allergy match = the medication's active ingredient (case- and accent-insensitive) appears inside the description of any `alergia` background entry of the pet. Off-catalog treatments check their typed name the same way.
- A3: Treatment fields: `medication_id` (nullable), `medication_name` (catalog snapshot or manual), `active_ingredient` (nullable for manual), `dose_mg` (required, > 0), `dose_volume` (nullable, ml or units), `route` enum (`oral`, `subcutanea`, `intramuscular`, `intravenosa`, `topica`, `oftalmica`, `otica`, `otra`), `frequency` (required text, e.g. "Cada 12 horas"), `duration_days` (required int ≥ 1), `instructions` (optional), `is_manual`, `allergy_confirmed`. Treatments are immutable once saved (like closed consultations); only on `abierta` consultations.
- A4: Clinic data from `config/clinic.php` (env `CLINIC_NAME`, `CLINIC_NIT`, `CLINIC_ADDRESS`, `CLINIC_PHONE`); logo deferred. Prescription is a printable Inertia page (browser "Imprimir / Guardar como PDF"); no new PDF dependency.
- A5: Access — catalog CRUD `administrador`; catalog read (for prescribing) `veterinario`; prescribe `veterinario`; prescription view/print `veterinario` and `recepcionista` (and `administrador`); prescriptions list per pet `recepcionista`, `veterinario`, `administrador` (shows only prescription data, no clinical detail).

### Integration contract (Codex backend ⇄ agy frontend)
- Enums: `App\Enums\ConcentrationUnit` (mg_ml "mg/ml", mg_unidad "mg/unidad"), `App\Enums\AdministrationRoute` (labels: Oral, Subcutánea, Intramuscular, Intravenosa, Tópica, Oftálmica, Ótica, Otra). `{ value, label }` option lists.
- Types:
  - `Medication` = `{ id, active_ingredient, commercial_name, presentation, concentration, concentration_unit, concentration_unit_label, dose_min_mg_kg, dose_max_mg_kg, is_active }`
  - `Treatment` = `{ id, consultation_id, medication_id, medication_name, active_ingredient, dose_mg, dose_volume, dose_volume_unit ('ml'|'unidad'|null), route, route_label, frequency, duration_days, instructions, is_manual, allergy_confirmed, vet: { id, name }, created_at, prescription_url }`
- Routes / pages:
  - `GET /catalogos` (name `catalogos`, administrador) → `Catalogos` props `{ medications: Medication[], concentrationUnits: Option[] }` (vaccines/services tabs stay placeholders).
  - `POST /catalogos/medicamentos`, `PUT /catalogos/medicamentos/{medication}` (fields of A1 except is_active), `POST /catalogos/medicamentos/{medication}/estado` `{ is_active }`.
  - `Expediente/Show` adds props `medications: Medication[]` (active only), `routes: Option[]`, `treatments: Treatment[]` (all of the pet, newest first), and each `Consultation` gets `treatments: Treatment[]`.
  - `GET /consultas/{consultation}/dosis?medication_id=` (name `treatments.dose`, veterinario) → JSON `{ weight, min_mg, max_mg, min_volume, max_volume, volume_unit, message, allergy: { matched: bool, allergies: string[] } }`; no weight → `message` "Registre el peso del paciente en la consulta para calcular la dosis." and null numbers.
  - `POST /consultas/{consultation}/tratamientos` `{ medication_id?, medication_name?, dose_mg, dose_volume?, route, frequency, duration_days, instructions?, allergy_confirmed? }`; closed consultation → error on `consultation` "La consulta está cerrada; no se pueden agregar tratamientos."; allergy match without confirmation → error on `allergy_confirmed` "El paciente tiene alergia registrada a este medicamento. Confirme explícitamente para continuar."; inactive medication → error on `medication_id`.
  - `GET /tratamientos/{treatment}/receta` (name `prescriptions.show`) → `Recetas/Show` props `{ clinic: { name, nit, address, phone }, treatment: Treatment, pet: Pet, owner: Owner, vet: { id, name }, issued_at }`; missing dose or frequency → 422 page error "La receta no puede generarse: falta la dosis o la frecuencia."
  - `GET /mascotas/{pet}/recetas` (name `prescriptions.index`) → `Recetas/Index` props `{ pet: Pet, owner: Owner, prescriptions: [{ id, medication_name, dose_mg, frequency, duration_days, vet: { id, name }, created_at, prescription_url }] }`.
- UI copy in Spanish; identifiers/comments in English.

## Tasks
- [x] T1 (Codex; 73/73 tests, 675 assertions after correction batch) — S1–S8 backend: enums, migrations (medications, treatments), models, factories, demo seeder of ~6 medications, config/clinic.php, form requests, DoseCalculator + AllergyChecker services, controllers, routes, policies, audit, feature tests. Route: delegated to Codex via herdr (parallel unit with T2). Surface: app/**, config/clinic.php, database/**, routes/web.php, tests/**.
- [x] T2 (agy; build OK) — S1–S7 frontend: `Catalogos` medications tab (list/create/edit/deactivate), prescribe form inside a consultation in `Expediente/Show` (catalog or manual, dose suggestion range in mg + ml/units, allergy warning with explicit confirm checkbox), treatments section + per-consultation list, `Recetas/Show` printable (print button, print CSS), `Recetas/Index`, link to recetas from `Propietarios/Show` pets for recepcionista. Route: delegated to agy via herdr. Surface: resources/js/**.
- [x] T3 (suite 73/73, build OK, dev DB migrated+seeded, independent verification done) — Integration: suite + build + migrate/seed dev DB + contract spot check + independent verification + commit. Inline (Claude).

## Log
L1 (2026-11-12, user, verbatim): "si, los confirmo, si luego me dicen algo los ajustamos y vamos con la de trataientos"
L2: Scope = UC-11..14 plus the medications half of UC-18 (prerequisite for UC-11/12). Vaccines catalog deferred to the Vaccination phase.
L3: T1 Codex: 68/68 tests, 662 assertions (MedicationController, TreatmentController, PrescriptionController, DoseCalculator, AllergyChecker, TreatmentData). T2 agy: Catalogos, Expediente/Show prescribe, Recetas/Show + Index, Propietarios link; build OK. Claude integration: suite 68/68, build OK, routes match frontend URLs. Blocker found by Claude: unrequested migration 2026_11_12_180003_make_consultation_weight_nullable relaxes RN-09 at DB level only to test the no-weight path. Independent read-only verification launched on agy.
L4: Independent verification (agy): blocker weight-nullable migration confirmed; advisories promoted to blockers: treatments NOT NULL dose/frequency/duration, missing concentration_unit_label, one-way allergy substring (RN-07 miss for "Penicilina G sódica" vs "Penicilina"). Codex batch: migration deleted, NOT NULL restored, shared medication data helper, bidirectional + whole-word allergy match. Recheck by Claude: 73/73 tests, 675 assertions; no new ->change() migrations. Phase 4 closed. A1–A5 pending user confirmation.

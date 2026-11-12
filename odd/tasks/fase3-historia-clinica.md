# Phase 3 — Clinical history: record view, consultations, evolution notes, background, attachments, weight history (UC-08, UC-09, UC-10, UC-26, UC-29)
Objective: real backend + wired frontend for the vet's clinical workflow. Source of truth: `requisitos.md` (UC-08, UC-09, UC-10, UC-26, UC-29; RU-VET-01/02/03/08/12/14; RN-03, RN-04, RN-08, RN-09, RN-13). Builds on Phase 1 (`odd/tasks/fase1-seguridad.md`) and Phase 2 (`odd/tasks/fase2-pacientes-agenda.md`: Pet, MedicalRecord one-per-pet, Appointment statuses, Cola, AuditLogger, role middleware).
Branch: none (not a git repo). Test runner: `DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5434 DB_DATABASE=proyday_test DB_USERNAME=proyday DB_PASSWORD=secret php artisan test --compact`. Delegation: all workers launched via HerdrCLI (Codex pane `wE:p8` backend, agy pane `wE:p9` frontend).

## Specs

S1 (UC-08, RU-VET-01/08, OBS-CLI-01) — Clinical record view: "La ficha del paciente muestra todo su historial en orden cronológico en una sola pantalla." Shows patient and owner data; "muestra de forma destacada las alergias y antecedentes"; consultations newest first; selecting a consultation shows "el detalle completo con sus notas de evolución" (and its attachments). Empty: "El paciente no registra atenciones anteriores". Treatments, vaccines and vaccine alerts belong to later phases (out of scope; the page may show their sections as empty placeholders).

S2 (UC-09, RU-VET-02, RN-03, RN-09, RN-08) — New consultation: "motivo, anamnesis, constantes fisiológicas, examen físico y diagnóstico" — fields: reason, anamnesis, weight (kg), temperature (°C), heart rate, respiratory rate, physical exam, diagnosis + diagnosis type (`presuntivo`/`definitivo`). "El peso y la temperatura del paciente son obligatorios en cada consulta" — missing → "El sistema impide guardar la consulta y señala los campos faltantes." On save, "actualiza el peso actual del paciente". "Solo el usuario con rol de Médico Veterinario puede registrar diagnósticos". "Un paciente en estado 'Fallecido' o 'Baja' no puede recibir nuevas citas, consultas ni vacunas." Optional link to the appointment the vet is attending from the queue.

S3 (UC-09 step 8, RN-04, OBS-CLI-04) — Close: "El Médico cierra la consulta y el sistema la marca como inalterable." "Una consulta cerrada no puede modificarse; cualquier corrección se registra como nota aclaratoria." While open, the consultation can be edited by its author.

S4 (UC-10, RU-VET-03, RN-04) — Evolution notes: "Las notas quedan vinculadas a la consulta con fecha, hora y médico responsable." Allowed on open and closed consultations; type `evolucion` or `aclaratoria` (closed consultation corrections are `aclaratoria`). Empty note: "El sistema impide guardarla."

S5 (UC-09 alt A, RU-VET-08) — Background: "Necesito registrar las alergias, enfermedades crónicas y antecedentes relevantes del paciente." Types `alergia`, `enfermedad_cronica`, `antecedente`; description; recorded date and vet. "Los antecedentes y alergias se muestran de forma destacada en la ficha del paciente."

S6 (UC-26, RU-VET-12, RN-13) — Attachments: study type "laboratorio, radiografía, ecografía u otro", linked to a consultation of that patient, allowed "incluso cuando llegan después de cerrada la consulta". "Los archivos adjuntos solo pueden ser PDF, JPG o PNG de hasta 10 MB; un adjunto no se elimina, solo puede anularse indicando el motivo." Invalid → "El sistema rechaza la carga y muestra los formatos y el tamaño permitidos." View/download in-app. Void: "marca el adjunto como 'Anulado', lo conserva sin mostrarlo en la historia clínica y registra la operación en la bitácora".

S7 (UC-29, RU-VET-14) — Weight history: "una tabla con fecha, peso y variación respecto a la consulta anterior" and "un gráfico de la evolución del peso"; filter by date range. One consultation only: "muestra el único peso y el mensaje 'No hay datos suficientes para mostrar la evolución'".

S8 — Audit log (AuditLogger, module `historia_clinica`) for consultation create/update/close, note create, background create, attachment upload/void.

S9 — Queue integration: from `Cola`, a vet opens the patient's clinical record to attend (passes the appointment). Closing a consultation linked to an `en_espera` appointment sets that appointment to `atendida` (removes it from the queue).

### Assumptions (confirm with the user if wrong)
- A1: Access — all clinical-history routes (view and write) are `veterinario` only (UC-08/09/10/26/29 actor; RN-03; matches frontend `clinical.*` permissions). Other roles get 403 and the sidebar entry stays hidden for them.
- A2: Consultation statuses `abierta` / `cerrada`. Only the author vet edits or closes an open consultation; any vet may add notes and attachments. Diagnosis is optional while open but required to close.
- A3: Validation ranges — weight 0.01–200 kg (2 decimals), temperature 30.0–45.0 °C (1 decimal), heart/respiratory rate optional integers 1–400. `pets.current_weight` (nullable decimal) stores the latest consultation weight.
- A4: Attachments stored on the private `local` disk under `attachments/{pet_id}/`, served only through an authorized route; never public URLs.
- A5: Background entries are append-only in this phase (no edit/delete).

### Integration contract (Codex backend ⇄ agy frontend)
- Enums: `App\Enums\ConsultationStatus` (abierta/cerrada), `App\Enums\DiagnosisType` (presuntivo/definitivo), `App\Enums\NoteType` (evolucion/aclaratoria), `App\Enums\BackgroundType` (alergia/enfermedad_cronica/antecedente), `App\Enums\StudyType` (laboratorio/radiografia/ecografia/otro). Each has `label()` in Spanish; props send `{ value, label }` lists.
- Types:
  - `Consultation` = `{ id, pet_id, appointment_id, vet: { id, name }, status, status_label, reason, anamnesis, weight, temperature, heart_rate, respiratory_rate, physical_exam, diagnosis, diagnosis_type, diagnosis_type_label, created_at, closed_at, can_edit, notes: Note[], attachments: Attachment[] }`
  - `Note` = `{ id, type, type_label, body, vet: { id, name }, created_at }`
  - `BackgroundEntry` = `{ id, type, type_label, description, vet: { id, name }, created_at }`
  - `Attachment` = `{ id, consultation_id, study_type, study_type_label, original_name, mime_type, size, vet: { id, name }, created_at, url }` (`url` = `route('attachments.show', id)`; voided attachments are NOT sent)
- Routes / pages (all inside `auth` + `password.change` + `role:veterinario`):
  - `GET /expediente` (name `expediente`) → `Expediente/Index` props `{ recentPets: [{ id, name, species_label, owner: { id, full_name }, last_consultation_at }] }` (10 most recently consulted). Patient picking uses existing `GET /buscar`.
  - `GET /mascotas/{pet}/historia?appointment_id=` (name `clinical.show`) → `Expediente/Show` props `{ pet: Pet & { current_weight }, owner: Owner, background: BackgroundEntry[], consultations: Consultation[], appointment: { id, reason } | null, diagnosisTypes, noteTypes, backgroundTypes, studyTypes: Option[] }`.
  - `POST /mascotas/{pet}/consultas` `{ appointment_id?, reason, anamnesis, weight, temperature, heart_rate?, respiratory_rate?, physical_exam, diagnosis?, diagnosis_type? }`; dead/baja → error on `pet_id` "El paciente está registrado como fallecido o dado de baja y no puede recibir nuevas consultas."; missing weight/temperature → field errors.
  - `PUT /consultas/{consultation}` same fields; closed → 403 / error "La consulta está cerrada y no puede modificarse. Registre una nota aclaratoria."
  - `POST /consultas/{consultation}/cerrar` → status `cerrada`, `closed_at = now`; no diagnosis → error on `diagnosis` "Registre el diagnóstico antes de cerrar la consulta."
  - `POST /consultas/{consultation}/notas` `{ type, body }`; on closed consultation type is forced/validated to `aclaratoria`.
  - `POST /mascotas/{pet}/antecedentes` `{ type, description }`.
  - `POST /consultas/{consultation}/adjuntos` multipart `{ study_type, file }`; invalid → error on `file` "Solo se permiten archivos PDF, JPG o PNG de hasta 10 MB."
  - `GET /adjuntos/{attachment}` (name `attachments.show`) → streams the file inline (404 when voided).
  - `POST /adjuntos/{attachment}/anular` `{ reason }`.
  - `GET /mascotas/{pet}/peso?from=&to=` (name `clinical.weight`) → JSON `{ points: [{ date, weight, variation }], message: string|null }` (`variation` null for the first point; `message` = "No hay datos suficientes para mostrar la evolución" when < 2 points).
- UI copy in Spanish; identifiers/comments in English.

## Tasks
- [x] T1 (Codex; 52/52 tests, 482 assertions) — S1–S9 backend: enums, migrations (consultations, consultation_notes, background_entries, attachments, pets.current_weight), models, factories, form requests, policy, controllers, routes, AuditLogger calls, appointment → `atendida` on close, feature tests. Route: delegated to Codex via herdr (parallel unit with T2, disjoint surfaces). Surface: app/**, database/**, routes/web.php, tests/Feature/**.
- [x] T2 (agy; npm run build OK) — S1–S7, S9 frontend: `Expediente/Index` (search + recent), `Expediente/Show` (highlighted background, chronological consultations with detail, new/edit/close consultation form, notes, attachments upload/view/void, weight table + chart), "Atender" action in `Cola` for vets, replace mock `Expediente.tsx`. Route: delegated to agy via herdr. Surface: resources/js/**.
- [x] T3 (53/53 tests, 506 assertions; build OK; dev DB migrated; independent verification done) — Integration: suite + build + pages-exist check + migrate on dev DB + spot checks. Inline (Claude).

## Log
L1 (2026-11-12, user, verbatim): "si, pero antes ya sabes las sesiones que te van a ayudar verdad" / "listo, todo via HerdrCLI no te olvides, entonces prosigue"
L2: Phase chosen by Claude following requisitos.md traceability matrix (Módulo de Historia Clínica: RU-VET-01/02/03/08/12/14) — prerequisite for Treatments and Vaccination. Frontend writer is agy (Copilot not running in this herdr tab).
L3: T2 done by agy (Expediente/Index.tsx, Expediente/Show.tsx, Cola "Atender", permissions scoped to clinical.view); build OK. T1 first attempt: Codex made no changes (its own config tried to sub-delegate to an unavailable model); re-sent with explicit "implement inline, no delegation, no engram".
L4: T1 done by Codex on retry (ClinicalHistoryController, ConsultationPolicy, 5 enums, 4 models, 5 migrations, ClinicalHistoryTest 13 tests). T3 so far: suite 52/52 (482 assertions), build OK, dev DB migrated, frontend URLs match routes. Blocker found by Claude: show() sends pet/owner via toArray() without species_label/sex_label/status_label/age_label/full_name (contract Pet/Owner). Risk items 1+2 → independent read-only verification launched on agy before one Codex correction batch.
L5: Independent verification (agy, read-only): S1-S9 pass except blocker pet/owner labels; advisory decimal:1 rejecting temperature 38 promoted to blocker. Codex correction batch: shared App\Support\OwnerPetData (used by OwnerController + ClinicalHistoryController), temperature decimal:0,1, foreign appointment_id renders appointment null, close() checks en_espera + same pet. Recheck by Claude: 53/53 tests, 506 assertions; props spot check OK. Phase 3 closed.
L6 (2026-11-12, user, verbatim): "si, los confirmo, si luego me dicen algo los ajustamos" — A1–A5 confirmed.

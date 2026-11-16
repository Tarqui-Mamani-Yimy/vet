# Services performed in a consultation, preloaded at charge (UC-20)
Objective: the vet records the services performed in a consultation; the cash charge form preloads them with current rates. Branch: feat/consultation-services (based on feat/treatment-notes). Runner: PHPUnit; locally `php8.4-sqlite3` is missing, so run against a scratch Postgres DB (`DB_CONNECTION=pgsql DB_DATABASE=<scratch>`).

## Specs
S1 (UC-20) — "Permite registrar el cobro de los servicios prestados en una atención." Main flow: "1. El Recepcionista selecciona la atención finalizada. 2. El sistema carga los servicios registrados con sus tarifas. 3. El Recepcionista agrega o quita servicios si corresponde. 4. El sistema calcula el total."

S2 — Schema: new table `consultation_services` (id, consultation_id FK cascadeOnDelete, service_id FK restrictOnDelete, quantity unsigned smallint >= 1, timestamps), unique (consultation_id, service_id). Models: `Consultation::services()` HasMany `ConsultationService` (belongsTo service). No price is stored here: the rate is taken from the service at charge time (the existing `charge_items` already snapshot the price, UC-19 "aplica el nuevo precio solo a las atenciones posteriores").

S3 — Contract, PUT `consultations.services.sync` (`/consultas/{consultation}/servicios`), body `{ items: [{ service_id, quantity }] }` (array, may be empty = clear). Replaces the consultation's set. Authorization: same as `ConsultationPolicy::update` (owning vet, consultation `abierta`), otherwise 403. Validation: `service_id` exists in services and `is_active = true`, distinct; `quantity` integer 1..99. Audit: module `historia_clinica`, action `services_updated`, newValues `{ consultation_id, items }`. Redirects back to `clinical.show` with success "Servicios actualizados correctamente."

S4 — Contract, Expediente/Show props: each `consultation` gains `services: Array<{ service_id: number, name: string, price: string, quantity: number }>`; the page gains top-level `serviceOptions: Array<{ id: number, name: string, price: string }>` (active services ordered by name).

S5 — Contract, Caja/Index props: each item of `pendingAttentions` gains `services: Array<{ service_id: number, name: string, price: string, quantity: number }>` — only services that are still active (an inactive service is skipped). The POST charge contract is unchanged.

S6 — UI Expediente/Show.tsx: in each consultation, section "Servicios realizados": read-only list (name × quantity, price) for everyone; when `can_edit` is true, an editor (add a service from `serviceOptions`, change quantity, remove, button "Guardar servicios") that PUTs S3. Empty state: "Sin servicios registrados".

S7 — UI Caja/Index.tsx: when the receptionist selects a pending attention that has no charge yet, the items list is prefilled from that attention's `services` (service_id + quantity); she can still add/remove items as today. Selecting another attention replaces the prefill. Attentions with an existing charge (partial payment flow) behave as today.

## Tasks
- [x] T1 (opencode-back, delegated: user-assigned backend role) — S1–S5. Surface: database/migrations/**, app/Models/ConsultationService.php, app/Models/Consultation.php, database/factories/ConsultationServiceFactory.php, app/Http/Requests/SyncConsultationServicesRequest.php, app/Http/Controllers/ClinicalHistoryController.php, app/Http/Controllers/CashController.php, routes/web.php, tests/Feature/ConsultationServicesTest.php.
- [x] T2 (agy-front, delegated: user-assigned frontend role) — S6–S7 against S3–S5. Surface: resources/js/Pages/Expediente/Show.tsx, resources/js/Pages/Caja/Index.tsx, resources/js/types/**.

## Log
L1 (2026-11-16, user, verbatim): "ok" — accepting "¿agregamos 'Servicios realizados' en la consulta para que la caja los traiga ya cargados al cobrar?"
L2 (2026-11-16): T1 by opencode-back, T2 by agy-front. Claude guarded the migration's raw `ADD CONSTRAINT ... CHECK` to pgsql only (SQLite, the phpunit.xml test DB, does not support it); reverted OpenCode's out-of-scope `.atl/` rewrite again. Suite on scratch Postgres (dropped): 132/132; dev DB migrated; `npm run build` OK.

# Phase 7 — Reports, dashboard and export (UC-21, UC-28 alt B export)
Objective: real reports, daily dashboard and PDF/Excel export. Source of truth: `requisitos.md` (UC-21; RU-ADM-07/08/09/11; UC-28 alt B "permite exportarlos"). Builds on Phases 1–6 (consultations, appointments, vaccine applications + VaccineAlertService, charges/charge_items/cash sessions, ClinicSettings helper, App\Support\*Data helpers).
Branch: `feat/fase7-reportes` (local git only, never push). Dependencies approved by the user and installed by Claude: `barryvdh/laravel-dompdf ^3.1`, `maatwebsite/excel ^4.0` (commit ae22a04). Test runner: `DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5434 DB_DATABASE=proyday_test DB_USERNAME=proyday DB_PASSWORD=secret php artisan test --compact`. Delegation via HerdrCLI: Codex `wE:p8` backend, agy `wE:p9` frontend.

## Specs

S1 (UC-21, RU-ADM-07) — Attentions report: "Reporte filtrable por rango de fechas, veterinario y servicio con totales." The admin "elige el tipo de reporte (atenciones, servicios o vacunación)", "define el rango de fechas y filtros (veterinario, especie, servicio)" and the system "muestra tablas y totales".

S2 (UC-21) — Services report: services provided in the range with quantities and amounts, filterable by date range, veterinarian and service, with totals.

S3 (UC-21, RU-ADM-08) — Vaccination report: "Reporte con cantidad de dosis aplicadas por vacuna y especie en el rango seleccionado."

S4 (UC-21 alt A, RU-ADM-11) — Export: "Botón de exportación que genera archivos .pdf y .xlsx descargables." Exported files apply the same filters. PDFs show the clinic data and logo (RU-ADM-10: "los aplica en recetas, carnets y reportes").

S5 (UC-28 alt B) — Cash closings history: "muestra los cierres con sus totales y diferencias, y permite exportarlos" — add PDF and .xlsx export to `Caja/Historial`.

S6 (UC-21 alt B, RU-ADM-09) — Dashboard: "El panel muestra los indicadores al ingresar al sistema." → "El sistema muestra las citas, atenciones y vacunas pendientes del día."

S7 (UC-21 E1) — Empty: "No existen registros en el rango seleccionado" (screen and export).

### Assumptions (confirm with the user if wrong)
- A1: Attentions = `cerrada` consultations by `closed_at` date. Row: date, patient, species, owner, vet, reason, diagnosis, services (from its charge items), charged total, payment status. Totals: count, count per vet, charged total, paid total. "Servicio" filter keeps attentions whose charge includes that service; "especie" filter by pet species.
- A2: Services report groups charge items by service (snapshot `service_name`) over charges created in the range: quantity, revenue (sum of line totals); filters vet (consultation vet) and service; grand totals. Discounts are reported as a separate total line, not spread over services.
- A3: Vaccination report: applications by `applied_at` in range, grouped by vaccine × species with dose counts; filters species and product type; grand total; also the detail list (date, patient, species, vaccine, lot, vet).
- A4: Dashboard indicators (all roles): today's appointments (total and by status), today's attentions (consultations created today; closed count), pending vaccines (overdue + due today, via VaccineAlertService rules), plus for administrador today's charged total and open cash sessions. After login users land on `/dashboard`; `/` redirects there.
- A5: Access — reports and exports: `administrador`. Date range defaults to the current month; max range 366 days.
- A6: Export formats via one endpoint per report: `format=pdf` (dompdf, A4 landscape, clinic header + logo, filters summary, tables, totals) and `format=xlsx` (one sheet, header row, totals row). File name `reporte-{tipo}-{from}-{to}.{ext}`.

### Integration contract (Codex backend ⇄ agy frontend)
- Routes / pages:
  - `GET /dashboard` (name `dashboard`, all roles) → `Dashboard` props `{ today, appointments: { total, by_status: { status, label, count }[] }, attentions: { total, closed }, pendingVaccines: { overdue, due_today, items: { pet: { id, name }, owner: { full_name, phone }, vaccine_name, next_dose_date, status_label }[] (max 10) }, cash: { charged_total, open_sessions } | null }` (`cash` only for administrador). `/` redirects to `/dashboard`; login redirects to `/dashboard`.
  - `GET /reportes?type=atenciones|servicios|vacunacion&from=&to=&vet_id=&species=&service_id=&product_type=` (name `reportes`, administrador) → `Reportes` props `{ type, filters, vets: { id, name }[], species: Option[], services: { id, name }[], productTypes: Option[], report: { columns: { key, label }[], rows: Record<string, string|number|null>[], totals: { label, value }[], groups?: { label, rows: { label, count }[] }[] }, message: string|null }`; `message` = "No existen registros en el rango seleccionado" when empty; invalid range → error on `to` "El rango de fechas no es válido (máximo 366 días)."
  - `GET /reportes/exportar?type=&format=pdf|xlsx&...same filters` (name `reportes.export`, administrador) → file download; empty → the file contains the E1 message.
  - `GET /caja/historial/exportar?from=&to=&format=pdf|xlsx` (name `cash.history.export`, administrador) → file download.
- Report payloads are built by one service per report type (`App\Services\Reports\*Report`) used by both the screen and the exports, so screen and file always match.
- UI copy in Spanish; identifiers/comments in English.

## Tasks
- [x] T1 (Codex; 107/107 tests) — S1–S7 backend: report services, ReportController + export classes (dompdf Blade views under resources/views/reports/**, Laravel Excel exports), cash history export, dashboard controller, `/` and login redirect to dashboard, feature tests. Route: delegated to Codex via herdr (parallel unit with T2). Surface: app/**, resources/views/reports/**, routes/web.php, tests/**.
- [x] T2 (agy; build OK) — S1–S7 frontend: `Reportes` page (type tabs, filters, table, totals, groups, empty message, "Exportar PDF" / "Exportar Excel" links with current filters), `Dashboard` indicators (cards, today's appointments by status, pending vaccines list with contact, admin cash card), export buttons on `Caja/Historial`. Route: delegated to agy via herdr. Surface: resources/js/**.
- [x] T3 (suite 108/108, 1177 assertions; build OK; real PDF/XLSX exports checked; verification: no blockers) — Integration: suite + build + real export smoke (open a generated PDF and XLSX) + contract and schema checks + independent verification + commit. Inline (Claude).

## Log
L1 (2026-11-12, user, verbatim): "si" (merge phase 6 and start Reportes)
L2 (2026-11-12, user choice): export option "Add 2 libraries (Recommended)" — barryvdh/laravel-dompdf + maatwebsite/excel. Local PHP lacked ext-gd/ext-intl; user ran `sudo apt install php8.4-gd php8.4-intl`. Packages installed by Claude; 8 composer audit advisories are pre-existing (symfony/*), verified against the previous lock — not introduced here, out of scope.
L3: T1 Codex: 107/107 tests, 1161 assertions (DashboardController, ReportsController, Reports services, PDF view, Excel exports); no migrations. T2 agy: Reportes, Dashboard, Caja/Historial export links; build OK. Claude integration: suite 107/107, build OK, routes OK; real export smoke on dev data: atenciones/vacunacion PDF (A4 landscape, E1 message) and XLSX (header, message, totals) generated. Suspected issues: PDF logo via http URL with dompdf remote disabled; empty clinic data prints "NIT: · ·". Independent verification launched on agy.
L4: Independent verification (agy): S1–S7 pass, no blockers; parent logo suspicion was wrong (uploaded logo is embedded as base64). Advisories fixed inline by Claude: dashboard top-10 pending vaccines now sorted by next_dose_date before capping (RED→GREEN test with 11 due-today + 1 overdue); PDF header omits empty NIT/address/phone. Remaining advisory (not fixed): dashboard scans all active pets in PHP — fine at clinic scale. Phase 7 closed. A1–A6 pending user confirmation.

# Multi-currency cash count by denomination (arqueo multimoneda)
Objective: when opening and closing the cash register, the receptionist picks the currencies she starts with (BOB always, USD optional) and counts cash by denomination; the close compares counted vs expected per currency. Branch: feat/cash-multicurrency (from fix/frontend-typecheck @ a067552). Delivery: ask-on-risk. Runner: PHPUnit on PostgreSQL `proyday_testing` (`php artisan test --compact`).

## Specs
S1 — User request, verbatim: "vamos con el arqueo multimoneda, recuerda que cuando abrimos una caja debemos de poder elegir con cuales monedas estamos emepezando, pero en el contexto boliviano". Confirmed decisions (L2–L4): currencies are **BOB always + USD optional** ("Bs siempre + USD opcional"); counting is **by denomination** ("Por denominación"); charges/payments stay **BOB only** ("No, solo Bs").

S2 — Currency catalog (enum `App\Enums\Currency`, values `BOB`, `USD`): label "Bolivianos"/"Dólares", symbol "Bs"/"US$". Denominations (bills and coins in circulation; assumption, editable later):
- BOB: 200, 100, 50, 20, 10, 5, 2, 1, 0.50, 0.20, 0.10
- USD: 100, 50, 20, 10, 5, 2, 1
Totals are computed on the server from `quantity × denomination` in integer cents; the client never sends totals.

S3 — Expected cash per currency at close: BOB = opening BOB + sum of BOB cash (`efectivo`) payments of the session (unchanged rule RN-12); USD = opening USD (no payment ever changes it). Difference = counted − expected per currency. A non-zero difference in **any** currency requires `justification` (existing message/key). A closed session cannot be reopened or changed (unchanged).

S4 — Schema (additive, no existing data changed):
- New table `cash_counts`: id, cash_session_id FK cascadeOnDelete, stage string (`apertura`|`cierre`), currency string(3), denomination decimal(10,2), quantity unsigned integer (> 0 rows only), timestamps; unique (cash_session_id, stage, currency, denomination).
- `cash_sessions` gains nullable decimal(12,2) `opening_amount_usd`, `counted_cash_usd`, `difference_usd` (null = session without USD). Existing BOB columns keep their meaning (`opening_amount`, `expected_cash`, `counted_cash`, `difference`, `cash_payments_total` are BOB). Sessions created before this feature have no count rows and render as "Sin detalle por denominación".

S5 — Contract POST `/caja/abrir`: body `{ currencies: ["BOB"] | ["BOB","USD"], counts: { BOB: { "<denomination>": quantity }, USD?: { ... } }, confirm_zero?: bool }`. Rules: `currencies` must contain BOB, may contain USD, nothing else; `counts.<cur>` keys must be valid denominations of that currency (formatted with 2 decimals or as integer, e.g. "200", "0.50"), quantities integers 0..10000; BOB total 0 still requires `confirm_zero` (existing key `confirm_zero`); USD selected with total 0 fails on `counts.USD` with "Agrega al menos un billete en dólares o quita esa moneda."; second open keeps the existing message, now on key `counts` (the `opening_amount` field no longer exists). `currencies` without BOB fails on `currencies` with "La caja siempre se abre con bolivianos."; invalid denomination fails on `counts.<CUR>` with "<symbol> <d,dd> no es una denominación válida."; invalid quantity fails on `counts.<CUR>.<denomination>`. Stores opening rows in `cash_counts` (stage `apertura`), `opening_amount` (BOB total), `opening_amount_usd` (USD total or null), `expected_cash` = BOB total. Audit `cash_opened` newValues include per-currency totals and counts.

S6 — Contract POST `/caja/cerrar`: body `{ counts: { BOB: {...}, USD?: {...} }, justification? }`. `counts.USD` is required iff the session opened with USD (error `counts.USD`: "Cuente los dólares de la caja para cerrarla.") and is ignored otherwise. Stores closing rows (stage `cierre`), `counted_cash`/`difference` (BOB), `counted_cash_usd`/`difference_usd` (USD or null). Audit `cash_closed` newValues include per-currency difference.

S7 — Contract `CashSessionData::make()` (props for Caja/Index, Caja/Cierre, Caja/Historial and export) keeps every existing field and adds `currencies: Array<{ currency: "BOB"|"USD", label, symbol, opening: string, expected: string, counted: string|null, difference: string|null, opening_counts: Array<{ denomination: string, quantity: number, subtotal: string }>, closing_counts: Array<{...}> }>` (BOB first). Caja/Index also gets `denominations: Array<{ currency, label, symbol, values: string[] }>`.

S8 — Cash history export (PDF/XLSX, `ReportsController::cashExport`): add columns "Fondo USD", "Contado USD", "Diferencia USD" (empty when the session has no USD); existing columns unchanged.

S9 — UI open (Caja/Index `OpenCashSection`): Bs section always shown, a toggle/checkbox "Incluir dólares (US$)" adds the USD section; each section is a grid of denominations with a quantity input and live subtotal, plus the currency total; zero-Bs confirmation keeps working; posts S5.

S10 — UI close (`CerrarCajaModal`): one count grid per currency of the session showing expected, counted (live) and difference per currency; justification required when any difference ≠ 0; posts S6.

S11 — UI detail/history: Caja/Cierre shows, per currency, opening/expected/counted/difference and the opening and closing denomination tables (or "Sin detalle por denominación"); Caja/Historial shows USD difference when present.

## Tasks
- [x] T1 (inline, Claude: OpenCode unavailable, user L6) — S1–S8 backend: enum, migration, model, counting service, open/close, CashSessionData, export, tests. Surface: app/Enums/Currency.php, app/Models/CashCount.php, app/Models/CashSession.php, database/migrations/**, database/factories/**, app/Services/CashCounter.php, app/Http/Controllers/CashController.php, app/Support/CashSessionData.php, app/Http/Controllers/ReportsController.php, tests/Feature/CashRegisterTest.php, tests/Feature/ConsultationServicesTest.php, tests/Feature/ReportsTest.php.
- [x] T2 (agy via herdr, delegated: user-assigned frontend role, L6) — S9–S11 frontend against S5–S7. Surface: resources/js/Pages/Caja/Index.tsx, resources/js/Pages/Caja/Cierre.tsx, resources/js/Pages/Caja/Historial.tsx, resources/js/types/**, resources/js/utils/formatters.ts.
- [x] T3 (inline) — integration: full suite, typecheck, end-to-end check against the running app, work-unit commits.

## Log
L1 (2026-11-29, user, verbatim): "vamos con el arqueo multimoneda, recuerda que cuando abrimos una caja debemos de poder elegir con cuales monedas estamos emepezando, pero en el contexto boliviano"
L2 (2026-11-29, user answer): USD cash payments? → "No, solo Bs".
L3 (2026-11-29, user answer): counting → "Por denominación (Recommended)".
L4 (2026-11-29, user answer): currencies → "Bs siempre + USD opcional (Recommended)".
L5 (2026-11-29): explorer mapped cash code. Expected cash is maintained in ChargeService::recordPayment and recomputed in CashController::close (integer cents); CashSessionData is the single props/export contract; close modal uses router.post with local state. Forecast ~700–900 authored lines (backend ~450, frontend ~400) > 400 → delivery as 2 work-unit commits (backend, frontend) on feat/cash-multicurrency.
L6 (2026-11-29, user, verbatim): "en este momento solo contamos con Agy, prosigue con la tarea" → T1 inline by Claude, T2 delegated to agy via herdr after T1 contract is green.
L7 (2026-11-29): T1 done inline. RED observed (17/27 cash tests failing), GREEN 40/40 cash+reports, full suite 153/153 on proyday_testing; dev DB migrated. New: app/Enums/Currency.php, app/Models/CashCount.php, app/Services/CashCounter.php, tests/Feature/CashCountTest.php (8 tests); existing cash tests migrated to the counts contract. Frontend still posts the old contract until T2.
L8 (2026-11-29): T2 by agy (pane wE:pF), diff limited to the 5 allowed surfaces; agy reported tsc 0 and CashCountTest+CashRegisterTest 21/21. Claude T3: tsc 0, `npm run build` OK, full suite 153/153; end-to-end on the running app as recepcionista with the UI payload shapes: open BOB 302.00 + USD 140.00 (5 count rows), close without justification refused ("Justifique la diferencia para cerrar la caja."), close with justification stored counted USD 120.00 / difference -20.00 and 5 closing rows. Not verified: the rendered UI in a browser (no interactive headless browser available). Test data left in dev DB: cash session #2.

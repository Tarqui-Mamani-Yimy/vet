# Emails to pet owners (correos a propietarios)
Objective: send owners, through the existing Brevo mailer and database queue, their pet's prescription, vaccine reminders, vaccine card, payment receipt and appointment confirmations/reminders. Branch: feat/owner-emails (from feat/auth-email-login-reset-link @ 24b09b5). Delivery: one work-unit commit per task. Runner: PHPUnit on PostgreSQL `proyday_testing`.

## Specs
S1 — User request, verbatim (L1–L3): "creo que deberia de ser posible enviarle a sus dosis o medicamentos que se les recetaron a sus animales por correo o algo asi"; then "entonces que podemos mandar por correo al usuario"; decision: "con la primera y asi sucesivamente" over the proposed list (1 receta, 2 recordatorio de vacuna, 3 carnet de vacunas, 4 comprobante de pago, 5 confirmación/recordatorio de cita).

S2 — Shared rules (assumptions announced to the user, editable): documents (prescription, vaccine card, receipt) are sent manually with a button "Enviar al propietario"; reminders (vaccines, appointments) are automatic via a scheduled command. Every email is queued, goes to `owners.email`, uses one shared HTML layout with the clinic name, and every manual send is audited. The button reports "Se envió … a <email>." via flash. Clinical history (diagnosis, notes) is never emailed.

S3 — Prescription (task T1): POST `/tratamientos/{treatment}/receta/enviar` (`prescriptions.email`), roles administrador, veterinario, recepcionista (same as viewing). Rejects a treatment that fails `PrescriptionGuard` (same 422 as the page). Email subject "Receta de <pet> — <clinic>"; body: pet, owner, vet, date, medication, active ingredient, dose (mg and volume when present), route, frequency, duration, instructions, allergy note when confirmed. Audit action `prescription_emailed` (module historia_clinica). Button on Recetas/Show next to print.

S4 — Vaccine reminders (T2): command `vaccines:send-reminders` scheduled daily 08:00; for each active pet, the latest application per vaccine whose `next_dose_date` is between today and today+3 (assumption) and not yet reminded gets one email; the application is marked `reminder_sent_at` so it is never sent twice.

S5 — Vaccine card (T3): POST `/mascotas/{pet}/carnet-vacunas/enviar`, same roles as the card; email lists every application (vaccine, date, dose, lot, next dose). Audit `vaccine_card_emailed`.

S6 — Receipt (T4): POST `/cobros/{charge}/comprobante/enviar`, roles administrador, recepcionista; email with items, discount, total, payments and balance. Audit `receipt_emailed`.

S7 — Appointments (T5): confirmation email queued after an appointment is created or rescheduled; reminder by command `appointments:send-reminders` daily 08:00 for tomorrow's `programada` appointments, marked `reminder_sent_at`.

## Tasks
- [x] T1 (inline) — S2, S3. Prescription email.
- [x] T2 (inline) — S2, S4. Vaccine reminders.
- [x] T3 (inline) — S2, S5. Vaccine card email.
- [x] T4 (inline) — S2, S6. Receipt email.
- [x] T5 (inline) — S2, S7. Appointment confirmation and reminder.

## Log
L1 (2026-11-29, user, verbatim, earlier list): "creo que deberia de ser posible enviarle a sus dosis o medicamentos que se les recetaron a sus animales por correo o algo asi"
L2 (2026-11-29, user, verbatim): "entonces que podemos mandar por correo al usuario"
L3 (2026-11-29, user, verbatim): "con la primera y asi sucesivamente"
L4 (2026-11-29): explorer map — owners.email is NOT NULL and required; Recetas/Show, Vacunas/Carnet, Caja/Comprobante don't use SecurityLayout so they need FlashToast; VaccineAlertService::forPet = latest application per vaccine, active pets only; no reminded columns on vaccine_applications/appointments; only schedule is backup:run 02:00; mail pattern = queued job + Mailable + blade view. Routes inline because units share the email layout and audit enum (not independent).
L5 (2026-11-29): T1 done. RED (route 404) → GREEN 2/2 OwnerEmailsTest; full suite green; email rendered with a seeded treatment and checked visually. Shared layout resources/views/emails/layouts/owner.blade.php. Note: app timezone is UTC, so dates in emails can show the next day after 20:00 Bolivia time (pre-existing, app-wide).
L6 (2026-11-29): T2 done. RED 3 tests → GREEN 5/5; full suite green; dev DB migrated (reminder_sent_at). Not run against dev DB on purpose (seeded owners have @example.test emails). Scheduler needs `php artisan schedule:work` (dev) or a cron calling `schedule:run` (server); `composer run dev` does not run it.
L7 (2026-11-29): T3 done (RED 2 → GREEN). Shared EmailOwnerButton component used by Recetas/Show and Vacunas/Carnet. Rendering the emails found a T2 bug: VaccineReminderMail called loadMissing on a plain Collection (Mail::fake never serializes); fixed to Eloquent Collection + sort by next_dose_date, pinned by a serialize/unserialize render test.
L8 (2026-11-29): commit 3e5c457 went in with the new serialization test failing (my shell chain checked grep, not the suite). Root cause: Mailable public properties are merged into the view data and override `with`, so the unsorted $applications won. Fixed by renaming the view variable to dueApplications; suite 167/167. Commits are now gated on the suite result.
L9 (2026-11-29): T4 done (RED 2 → GREEN 10/10; suite 169/169). Receipt mail reuses ChargeData::make (shared contract); ChargeData.owner gains `email` (additive). Rendered after serialize/unserialize with a seeded partial-payment charge.
L10 (2026-11-29): T5 done (RED 2 → GREEN 12/12; suite 171/171); dev DB migrated (appointments.reminder_sent_at); rescheduling clears the mark. Feature closed. Open notes for the user: schedulers need `php artisan schedule:work` locally or a cron on the server; seeded owners use @example.test addresses, so sending to them from the UI will bounce at Brevo.

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Internal staff of a small veterinary clinic in Bolivia, each signing in with a personal account:

- **Administrador:** manages staff accounts, catalogs (services, vaccines, medications), clinic settings, reports and the audit log.
- **Médico Veterinario:** works the clinical record: consultations, diagnoses, evolution notes, treatments with weight-based doses, vaccines, attachments.
- **Recepcionista:** registers owners and pets, schedules appointments, checks arrivals into the attention queue, charges services and opens/closes the daily cash register.

Pet owners (propietarios/tutores) are external: they never sign in, but receive prescriptions and vaccine cards.

## Product Purpose

VetCare OS replaces paper files and spreadsheets with one system that controls who accesses and changes clinical information, keeps a complete clinical history per patient, and gives the clinic consolidated data (attentions, services, vaccination, cash) for decisions. Success is a clinic day run end to end in the system: arrival, consultation, prescription, charge and cash close.

## Positioning

Academic/demo project, not deployed to a real clinic yet. "VetCare OS" is the product name shown to users; the clinic's own name and logo are configurable data (Catálogos › Clínica) and currently hold the generic "Clínica Veterinaria" with no logo.

## Operating Context

- Used on clinic desktop PCs during opening hours; staff sign in at the start of a shift and work in long sessions.
- Login is by username (not email) and password; temporary passwords force a change on first sign-in; password recovery sends a code by email (Brevo, pending sender setup).
- Money is recorded in bolivianos (Bs); a Binance P2P USDT/BOB rate is shown as informative reference only.
- Requirements and business rules live in `requisitos.md` (RU-ADM, RU-VET, RU-REC, RU-SIS, RN-01..RN-12).

## Capabilities and Constraints

- Laravel 13 + Inertia + React + Tailwind v4, PostgreSQL. All UI copy is Spanish.
- Role-based access enforced on the server (`role:` middleware) and mirrored in `resources/js/auth/permissions.ts`.
- Undecided: multi-currency cash counting, owner email notifications, clinic payment QR display.

## Brand Commitments

- Product name: **VetCare OS**. Spanish (neutral/professional) interface copy.

## Evidence on Hand

- No real clinic, customers, testimonials or metrics exist; none may be fabricated.
- Demo users and data come from seeders (`database/seeders`).

## Product Principles

1. Clinical data integrity over convenience: closed consultations are never edited, only annotated.
2. Each role sees and does only what its job requires.
3. Every critical operation is auditable.
4. Daily clinic work must be fast at a desk: few steps, clear states, no ambiguity in money or doses.

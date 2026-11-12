# Backups and recovery (RU-SIS-04)
Objective: periodic backups of the database and clinical files plus a tested recovery procedure. Source: `requisitos.md` RU-SIS-04. No new dependencies (uses the system `pg_dump`/`pg_restore` 17, matching the `proyday-db` postgres:17 container).
Branch: `feat/respaldos` (local git only). Test runner: `DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5434 DB_DATABASE=proyday_test DB_USERNAME=proyday DB_PASSWORD=secret php artisan test --compact`. Delegation via HerdrCLI: Codex `wE:p8`.

## Specs

S1 (RU-SIS-04) — "Necesitamos no perder la información clínica ante una falla técnica." → "Se realizan respaldos periódicos y existe un procedimiento de recuperación."

S2 — `php artisan backup:run`: creates `{BACKUP_PATH}/{YYYY-MM-DD_HHMMSS}/` with `database.dump` (`pg_dump --format=custom`), `files.tar.gz` (the `local` disk `private/` tree, i.e. attachments, and the `public` disk, i.e. clinic logo) and `manifest.json` `{ created_at, app_version (git short hash or null), database: { name, size, sha256 }, files: { size, sha256 }, laravel_version }`. On any failure the partial folder is removed, the command exits non-zero and an audit entry `backup_failed` is written; on success `backup_created`.

S3 — Periodic: scheduled daily at 02:00 (`routes/console.php`) with `withoutOverlapping()`; retention keeps the newest `BACKUP_KEEP` (default 14) successful backups and deletes older ones after a successful run only.

S4 — `php artisan backup:list`: table with name, date, database size, files size, checksum status (verifies sha256 of both files against the manifest).

S5 — `php artisan backup:restore {name}`: verifies checksums first (refuses on mismatch), asks for confirmation unless `--force`, refuses in `production` unless `--force`, restores the database with `pg_restore --clean --if-exists --no-owner` into the configured connection and the files into their disks; writes audit entry `backup_restored`. `--database-only` / `--files-only` options.

S6 — Recovery procedure document `docs/respaldos.md` (Spanish, user-facing): where backups live, how to run/list/restore, how to copy them off the machine, how to check the schedule (`php artisan schedule:list`) and that cron must run `php artisan schedule:run` every minute.

### Assumptions (confirm with the user if wrong)
- A1: Config in `config/backup.php`: `path` = env `BACKUP_PATH` (default `storage_path('app/backups')`), `keep` = env `BACKUP_KEEP` (14), binary paths env `PG_DUMP_PATH`/`PG_RESTORE_PATH` (default `pg_dump`/`pg_restore`). The backups folder is git-ignored and outside the public disk.
- A2: The database password is passed to `pg_dump`/`pg_restore` through the `PGPASSWORD` process environment, never on the command line or in logs/audit.
- A3: Backups on the same machine do not protect against a disk failure; off-machine copies (USB, NAS, cloud) are the clinic's responsibility and are documented in S6, not automated here.
- A4: Audit entries use module `sistema`, actor null (console).

## Tasks
- [x] T1 (Codex; 123/123 tests, 1236 assertions) — S2–S5 backend: config, BackupService (Symfony/Laravel Process), three commands, schedule, retention, audit, tests (Process::fake for command lines/retention/failure cleanup + one real pg_dump integration test that runs `pg_restore --list` on the produced dump). Route: delegated to Codex via herdr. Surface: app/**, config/backup.php, routes/console.php, tests/**, .gitignore.
- [x] T2 (docs/respaldos.md; restore drill passed) — S6 doc + real restore drill into a scratch database `proyday_restore_check` inside the container (never the dev DB), compare row counts. Inline (Claude).

## Log
L1 (2026-11-12, user, verbatim): "ok" (to "¿Avanzamos con los respaldos?")
L2: T1 by Codex; Claude fixed a test fake that silently wrote a stray file named "--format=custom" into the repo root when --file was missing (now throws). T2: docs/respaldos.md written; real drill: backup:run on dev DB (2026-11-12_234716, checksum OK) → backup:restore --database-only into scratch DB proyday_restore_check → 30/30 tables identical row counts; audit backup_created (dev) / backup_restored (scratch); scratch DB dropped. Files restore not drilled against live storage. A1–A4 pending user confirmation.

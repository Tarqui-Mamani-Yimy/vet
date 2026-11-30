<?php

use App\Services\AppointmentReminderService;
use App\Services\BackupService;
use App\Services\VaccineReminderService;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('backup:run', function (BackupService $backups): int {
    $path = $backups->run();
    if ($path === null) {
        $this->error('No se pudo crear el respaldo.');

        return 1;
    }
    $this->info('Respaldo creado: '.basename($path));

    return 0;
})->purpose('Create a database and files backup');

Artisan::command('backup:list', function (BackupService $backups): int {
    $rows = array_map(fn (array $backup): array => [
        $backup['name'], $backup['date'], number_format($backup['database_size']), number_format($backup['files_size']), $backup['checksum'],
    ], $backups->list());
    $this->table(['Nombre', 'Fecha', 'Tamaño BD', 'Tamaño archivos', 'Checksum'], $rows);

    return 0;
})->purpose('List backups and verify their checksums');

Artisan::command('backup:restore {name} {--force} {--database-only} {--files-only}', function (BackupService $backups): int {
    $name = (string) $this->argument('name');
    if (! $backups->verify($name)) {
        $this->error('El respaldo no existe o el checksum no coincide.');

        return 1;
    }
    if ((bool) $this->option('database-only') && (bool) $this->option('files-only')) {
        $this->error('Seleccione solo una opción: --database-only o --files-only.');

        return 1;
    }
    if (config('app.env') === 'production' && ! $this->option('force')) {
        $this->error('No se permite restaurar en producción sin --force.');

        return 1;
    }
    if (! $this->option('force') && ! $this->confirm('¿Confirma restaurar el respaldo ['.$name.']?')) {
        return 1;
    }
    if (! $backups->restore($name, (bool) $this->option('database-only'), (bool) $this->option('files-only'))) {
        $this->error('No se pudo completar la restauración.');

        return 1;
    }
    $this->info('Respaldo restaurado: '.$name);

    return 0;
})->purpose('Restore a verified backup');

Artisan::command('vaccines:send-reminders', function (VaccineReminderService $reminders): int {
    $this->info('Recordatorios de vacunas enviados: '.$reminders->send());

    return 0;
})->purpose('Email owners about vaccine boosters due within the next days');

Artisan::command('appointments:send-reminders', function (AppointmentReminderService $reminders): int {
    $this->info('Recordatorios de citas enviados: '.$reminders->send());

    return 0;
})->purpose("Email owners about tomorrow's programmed appointments");

app(Schedule::class)->command('backup:run')->dailyAt('02:00')->withoutOverlapping();
app(Schedule::class)->command('vaccines:send-reminders')->dailyAt('08:00')->withoutOverlapping();
app(Schedule::class)->command('appointments:send-reminders')->dailyAt('08:00')->withoutOverlapping();

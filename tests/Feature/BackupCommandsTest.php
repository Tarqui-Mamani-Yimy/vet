<?php

namespace Tests\Feature;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Process\PendingProcess;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;
use Tests\TestCase;

class BackupCommandsTest extends TestCase
{
    use RefreshDatabase;

    private string $backupPath;

    protected function setUp(): void
    {
        parent::setUp();
        $this->backupPath = sys_get_temp_dir().'/proyday-backups-'.Str::uuid();
        File::ensureDirectoryExists($this->backupPath);
        config(['backup.path' => $this->backupPath, 'backup.keep' => 3]);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->backupPath);
        parent::tearDown();
    }

    public function test_backup_run_writes_dump_archive_manifest_and_correct_checksums(): void
    {
        $this->travelTo('2026-11-12 02:00:00');
        $this->fakeBackupProcesses();

        $this->artisan('backup:run')->assertExitCode(0);
        $folder = $this->backupPath.'/2026-11-12_020000';
        $manifest = json_decode(file_get_contents($folder.'/manifest.json'), true);

        $this->assertFileExists($folder.'/database.dump');
        $this->assertFileExists($folder.'/files.tar.gz');
        $this->assertSame(hash_file('sha256', $folder.'/database.dump'), $manifest['database']['sha256']);
        $this->assertSame(hash_file('sha256', $folder.'/files.tar.gz'), $manifest['files']['sha256']);
        $this->assertSame(config('database.connections.pgsql.database'), $manifest['database']['name']);
        $this->assertNull($manifest['app_version']);
        Process::assertRanTimes(fn (PendingProcess $process): bool => basename($process->command[0]) === 'pg_dump', 1);
        Process::assertRan(fn (PendingProcess $process): bool => basename($process->command[0]) === 'pg_dump'
            && in_array('--format=custom', $process->command, true)
            && ! in_array(config('database.connections.pgsql.password'), $process->command, true)
            && ($process->environment['PGPASSWORD'] ?? null) === config('database.connections.pgsql.password'));
    }

    public function test_backup_process_failure_removes_partial_folder_exits_nonzero_and_audits_failure(): void
    {
        $this->travelTo('2026-11-12 02:00:00');
        $this->fakeBackupProcesses(pgDumpExitCode: 1);

        $this->artisan('backup:run')->assertExitCode(1);

        $this->assertDirectoryDoesNotExist($this->backupPath.'/2026-11-12_020000');
        $this->assertDatabaseHas('audit_logs', ['module' => 'sistema', 'action' => 'backup_failed', 'user_id' => null]);
    }

    public function test_successful_backup_creates_audit_entry_with_console_actor(): void
    {
        $this->fakeBackupProcesses();

        $this->artisan('backup:run')->assertExitCode(0);

        $this->assertDatabaseHas('audit_logs', ['module' => 'sistema', 'action' => 'backup_created', 'user_id' => null]);
    }

    public function test_retention_keeps_newest_successful_backups_and_deletes_older_ones_only_after_success(): void
    {
        config(['backup.keep' => 2]);
        $this->fakeBackupProcesses();
        foreach (['2026-11-10 02:00:00', '2026-11-11 02:00:00'] as $time) {
            $this->travelTo($time);
            $this->artisan('backup:run')->assertExitCode(0);
        }

        $this->travelTo('2026-11-12 02:00:00');
        $this->fakeBackupProcesses(pgDumpExitCode: 1);
        $this->artisan('backup:run')->assertExitCode(1);
        $this->assertDirectoryExists($this->backupPath.'/2026-11-10_020000');

        $this->fakeBackupProcesses();
        $this->artisan('backup:run')->assertExitCode(0);
        $this->assertDirectoryDoesNotExist($this->backupPath.'/2026-11-10_020000');
        $this->assertDirectoryExists($this->backupPath.'/2026-11-11_020000');
        $this->assertDirectoryExists($this->backupPath.'/2026-11-12_020000');
    }

    public function test_backup_list_reports_checksum_status_and_detects_tampered_backup(): void
    {
        $this->fakeBackupProcesses();
        $this->artisan('backup:run')->assertExitCode(0);
        $dump = glob($this->backupPath.'/*/database.dump')[0];
        file_put_contents($dump, 'tampered');

        $this->artisan('backup:list')->expectsOutputToContain('MISMATCH')->assertExitCode(0);
    }

    public function test_restore_refuses_checksum_mismatch_before_running_any_process(): void
    {
        $name = $this->createFakeBackup();
        file_put_contents($this->backupPath.'/'.$name.'/files.tar.gz', 'tampered');
        Process::fake();
        Process::preventStrayProcesses();

        $this->artisan('backup:restore '.$name.' --force')->assertExitCode(1);

        Process::assertRanTimes(fn (PendingProcess $process): bool => basename($process->command[0]) === 'pg_restore', 0);
    }

    public function test_restore_requires_confirmation_and_refuses_production_without_force(): void
    {
        $name = $this->createFakeBackup();
        Process::fake();
        Process::preventStrayProcesses();
        $this->artisan('backup:restore '.$name)->expectsConfirmation('¿Confirma restaurar el respaldo ['.$name.']?', 'no')->assertExitCode(1);
        Process::assertRanTimes(fn (PendingProcess $process): bool => basename($process->command[0]) === 'pg_restore', 0);

        config(['app.env' => 'production']);
        $this->artisan('backup:restore '.$name)->assertExitCode(1);
        Process::assertRanTimes(fn (PendingProcess $process): bool => basename($process->command[0]) === 'pg_restore', 0);
    }

    public function test_restore_runs_pg_restore_with_safe_arguments_and_password_only_in_environment(): void
    {
        $name = $this->createFakeBackup();
        Process::fake(function (PendingProcess $process) {
            return Process::result();
        });
        Process::preventStrayProcesses();

        $this->artisan('backup:restore '.$name.' --force')->assertExitCode(0);

        Process::assertRan(function (PendingProcess $process): bool {
            $argv = $process->command;

            return basename($argv[0]) === 'pg_restore'
                && in_array('--clean', $argv, true)
                && in_array('--if-exists', $argv, true)
                && in_array('--no-owner', $argv, true)
                && ! in_array(config('database.connections.pgsql.password'), $argv, true)
                && ($process->environment['PGPASSWORD'] ?? null) === config('database.connections.pgsql.password');
        });
        $this->assertDatabaseHas('audit_logs', ['module' => 'sistema', 'action' => 'backup_restored', 'user_id' => null]);
    }

    public function test_restore_database_only_and_files_only_run_only_the_selected_restore_process(): void
    {
        $name = $this->createFakeBackup();
        Process::fake(function (PendingProcess $process) {
            return Process::result();
        });
        Process::preventStrayProcesses();
        $this->artisan('backup:restore '.$name.' --force --database-only')->assertExitCode(0);
        Process::assertRanTimes(fn (PendingProcess $process): bool => basename($process->command[0]) === 'pg_restore', 1);
        Process::assertRanTimes(fn (PendingProcess $process): bool => basename($process->command[0]) === 'tar', 1);

        Process::fake(fn () => Process::result());
        Process::preventStrayProcesses();
        $this->artisan('backup:restore '.$name.' --force --files-only')->assertExitCode(0);
        Process::assertRanTimes(fn (PendingProcess $process): bool => basename($process->command[0]) === 'pg_restore', 1);
        Process::assertRanTimes(fn (PendingProcess $process): bool => basename($process->command[0]) === 'tar', 2);
    }

    public function test_backup_schedule_runs_daily_at_two_without_overlapping(): void
    {
        $schedule = app(Schedule::class);
        $backupEvent = collect($schedule->events())->first(fn ($event): bool => str_contains($event->command ?? '', 'backup:run'));

        $this->assertNotNull($backupEvent);
        $this->assertSame('0 2 * * *', $backupEvent->expression);
        $this->assertTrue($backupEvent->withoutOverlapping);
    }

    public function test_real_pg_dump_backup_is_readable_by_pg_restore_list(): void
    {
        $this->artisan('backup:run')->assertExitCode(0);
        $dump = glob($this->backupPath.'/*/database.dump')[0];
        $result = Process::command([config('backup.pg_restore_path'), '--list', $dump])->run();

        $this->assertTrue($result->successful(), $result->errorOutput());
        $this->assertStringContainsString('TABLE DATA', $result->output());
    }

    private function fakeBackupProcesses(int $pgDumpExitCode = 0): void
    {
        Process::fake(function (PendingProcess $process) use ($pgDumpExitCode) {
            $argv = $process->command;
            $binary = basename($argv[0]);
            if ($binary === 'pg_dump') {
                if ($pgDumpExitCode !== 0) {
                    return Process::result('', 'pg_dump failed', $pgDumpExitCode);
                }
                $fileIndex = array_search('--file', $argv, true);
                if ($fileIndex === false || ! isset($argv[$fileIndex + 1])) {
                    throw new \RuntimeException('pg_dump was invoked without a --file argument.');
                }
                file_put_contents($argv[$fileIndex + 1], 'fake database dump');
            }
            if ($binary === 'tar') {
                file_put_contents($argv[2], 'fake archive');
            }

            return Process::result();
        });
        Process::preventStrayProcesses();
    }

    private function createFakeBackup(): string
    {
        $this->fakeBackupProcesses();
        $this->artisan('backup:run')->assertExitCode(0);

        return basename(dirname(glob($this->backupPath.'/*/manifest.json')[0]));
    }
}

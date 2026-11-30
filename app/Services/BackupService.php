<?php

namespace App\Services;

use App\Enums\AuditAction;
use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Throwable;

class BackupService
{
    public function __construct(private readonly AuditLogger $auditLogger) {}

    public function run(): ?string
    {
        $createdAt = now();
        $name = $createdAt->format('Y-m-d_His');
        $folder = $this->path($name);
        $createdFolder = false;
        try {
            if (File::exists($folder)) {
                throw new \RuntimeException('The backup destination is unavailable.');
            }
            File::ensureDirectoryExists($folder);
            $createdFolder = true;
            $database = config('database.connections.'.config('database.default'));
            if (($database['driver'] ?? null) !== 'pgsql') {
                throw new \RuntimeException('Only PostgreSQL backups are supported.');
            }
            $dumpPath = $folder.'/database.dump';
            $filesPath = $folder.'/files.tar.gz';
            $dumpResult = $this->pgDump($database, $dumpPath);
            if (! $dumpResult->successful() || ! is_file($dumpPath)) {
                throw new \RuntimeException('Database backup process failed.');
            }
            $filesResult = $this->archiveFiles($filesPath);
            if (! $filesResult->successful() || ! is_file($filesPath)) {
                throw new \RuntimeException('File backup process failed.');
            }
            $manifest = [
                'created_at' => $createdAt->toIso8601String(),
                'app_version' => null,
                'database' => ['name' => $database['database'], 'size' => filesize($dumpPath), 'sha256' => hash_file('sha256', $dumpPath)],
                'files' => ['size' => filesize($filesPath), 'sha256' => hash_file('sha256', $filesPath)],
                'laravel_version' => app()->version(),
            ];
            File::put($folder.'/manifest.json', json_encode($manifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
            $this->auditLogger->log(null, 'sistema', AuditAction::BackupCreated, 'Respaldo creado correctamente.', newValues: ['name' => $name, 'database_size' => $manifest['database']['size'], 'files_size' => $manifest['files']['size']]);
            $this->applyRetention();

            return $folder;
        } catch (Throwable) {
            if ($createdFolder) {
                File::deleteDirectory($folder);
            }
            $this->auditLogger->log(null, 'sistema', AuditAction::BackupFailed, 'No se pudo crear el respaldo.', newValues: ['name' => $name]);

            return null;
        }
    }

    /** @return list<array{name:string,date:string,database_size:int,files_size:int,checksum:string}> */
    public function list(): array
    {
        $rows = [];
        foreach ($this->backupDirectories() as $name => $folder) {
            $manifest = $this->manifest($folder);
            $rows[] = ['name' => $name, 'date' => $manifest['created_at'] ?? $name,
                'database_size' => (int) ($manifest['database']['size'] ?? 0), 'files_size' => (int) ($manifest['files']['size'] ?? 0),
                'checksum' => $this->verify($name) ? 'OK' : 'MISMATCH'];
        }

        return $rows;
    }

    public function verify(string $name): bool
    {
        $folder = $this->pathForExistingName($name);
        if (! $folder) {
            return false;
        }
        $manifest = $this->manifest($folder);
        foreach (['database' => 'database.dump', 'files' => 'files.tar.gz'] as $key => $filename) {
            $path = $folder.'/'.$filename;
            $expected = $manifest[$key]['sha256'] ?? null;
            if (! is_string($expected) || ! is_file($path) || ! hash_equals($expected, hash_file('sha256', $path))) {
                return false;
            }
        }

        return true;
    }

    public function restore(string $name, bool $databaseOnly, bool $filesOnly): bool
    {
        $folder = $this->pathForExistingName($name);
        if (! $folder || ! $this->verify($name)) {
            return false;
        }
        if (! $filesOnly) {
            $config = config('database.connections.'.config('database.default'));
            $result = $this->pgRestore($config, $folder.'/database.dump');
            if (! $result->successful()) {
                return false;
            }
        }
        if (! $databaseOnly) {
            $localPath = Storage::disk('local')->path('');
            $target = dirname($localPath);
            $result = Process::command([config('backup.tar_path'), '--extract', '--gzip', '--file', $folder.'/files.tar.gz', '--directory', $target])->run();
            if (! $result->successful()) {
                return false;
            }
        }
        $this->auditLogger->log(null, 'sistema', AuditAction::BackupRestored, 'Respaldo restaurado correctamente.', newValues: ['name' => $name, 'database_only' => $databaseOnly, 'files_only' => $filesOnly]);

        return true;
    }

    public function backupPath(string $name): ?string
    {
        return $this->pathForExistingName($name);
    }

    private function pgDump(array $database, string $dumpPath): ProcessResult
    {
        $arguments = [config('backup.pg_dump_path'), '--format=custom', '--host='.$database['host'], '--port='.$database['port'],
            '--username='.$database['username'], '--dbname='.$database['database'], '--file', $dumpPath];

        return Process::command($arguments)->env(['PGPASSWORD' => $database['password'] ?? ''])->run();
    }

    private function pgRestore(array $database, string $dumpPath): ProcessResult
    {
        $arguments = [config('backup.pg_restore_path'), '--clean', '--if-exists', '--no-owner', '--host='.$database['host'], '--port='.$database['port'],
            '--username='.$database['username'], '--dbname='.$database['database'], $dumpPath];

        return Process::command($arguments)->env(['PGPASSWORD' => $database['password'] ?? ''])->run();
    }

    private function archiveFiles(string $archivePath): ProcessResult
    {
        $local = Storage::disk('local')->path('');
        $public = Storage::disk('public')->path('');
        File::ensureDirectoryExists($local);
        File::ensureDirectoryExists($public);
        $arguments = [config('backup.tar_path'), '-czf', $archivePath, '-C', dirname($local), basename($local), '-C', dirname($public), basename($public)];

        return Process::command($arguments)->run();
    }

    private function applyRetention(): void
    {
        $keep = max(1, (int) config('backup.keep', 14));
        $backups = array_filter($this->backupDirectories(), fn (string $folder, string $name): bool => $this->verify($name), ARRAY_FILTER_USE_BOTH);
        krsort($backups, SORT_STRING);
        foreach (array_slice($backups, $keep, null, true) as $folder) {
            File::deleteDirectory($folder);
        }
    }

    /** @return array<string,string> */
    private function backupDirectories(): array
    {
        if (! File::isDirectory(config('backup.path'))) {
            return [];
        }
        $directories = [];
        foreach (File::directories(config('backup.path')) as $folder) {
            $name = basename($folder);
            if (preg_match('/^\d{4}-\d{2}-\d{2}_\d{6}$/', $name) === 1) {
                $directories[$name] = $folder;
            }
        }
        krsort($directories, SORT_STRING);

        return $directories;
    }

    private function path(string $name): string
    {
        return rtrim(config('backup.path'), DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.$name;
    }

    private function pathForExistingName(string $name): ?string
    {
        if (basename($name) !== $name || preg_match('/^\d{4}-\d{2}-\d{2}_\d{6}$/', $name) !== 1) {
            return null;
        }
        $path = $this->path($name);

        return File::isDirectory($path) && ! is_link($path) ? $path : null;
    }

    private function manifest(string $folder): array
    {
        $path = $folder.'/manifest.json';
        if (! is_file($path)) {
            return [];
        }
        try {
            $manifest = json_decode(File::get($path), true, 512, JSON_THROW_ON_ERROR);

            return is_array($manifest) ? $manifest : [];
        } catch (Throwable) {
            return [];
        }
    }
}

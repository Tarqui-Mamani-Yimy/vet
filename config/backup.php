<?php

return [
    'path' => env('BACKUP_PATH', storage_path('app/backups')),
    'keep' => (int) env('BACKUP_KEEP', 14),
    'pg_dump_path' => env('PG_DUMP_PATH', 'pg_dump'),
    'pg_restore_path' => env('PG_RESTORE_PATH', 'pg_restore'),
    'tar_path' => env('TAR_PATH', 'tar'),
];

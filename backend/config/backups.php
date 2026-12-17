<?php

return [
    'directory' => env('LEADS_BACKUP_DIR', storage_path('backups')),
    'password' => env('LEADS_BACKUP_PASSWORD'),
    'dump' => env('MYSQL_DUMP_PATH', PHP_OS_FAMILY === 'Windows'
        ? env('MYSQL_BIN', 'C:\xampp\mysql\bin').'\mysqldump.exe'
        : 'mysqldump'),
];

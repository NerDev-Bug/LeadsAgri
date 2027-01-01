<?php

return [
    'email' => strtolower(trim((string) env('ADMIN_EMAIL', 'admin@leadsagri.com'))),
    'super_email' => strtolower(trim((string) env('SUPERADMIN_EMAIL', 'super.admin@leadsagri.com'))),
    'name' => env('ADMIN_NAME', 'Admin'),
];

<?php

return [
    'path' => env('FILAMENT_PATH', 'secure/portal/management/admin'),

    'auth' => [
        'guard' => env('FILAMENT_AUTH_GUARD', 'admin'),
        'password_broker' => env('FILAMENT_AUTH_PASSWORD_BROKER', 'admins'),
    ],
];

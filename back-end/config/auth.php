<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Authentication Defaults
    |--------------------------------------------------------------------------
    |
    | Ici, tu peux définir le guard et le password reset par défaut.
    | Par exemple, on laisse 'web' par défaut, mais tu peux modifier.
    |
    */

    'defaults' => [
        'guard' => 'web',
        'passwords' => 'users',
    ],

    /*
    |--------------------------------------------------------------------------
    | Authentication Guards
    |--------------------------------------------------------------------------
    |
    | Définit les guards pour l’authentification. Chaque guard utilise un
    | provider (table + modèle). Ici, on ajoute un guard 'client'.
    |
    */

    'guards' => [
        'web' => [
            'driver' => 'session',
            'provider' => 'users',
        ],

        'api' => [
            'driver' => 'sanctum',
            'provider' => 'users',
        ],

        // Nouveau guard pour clients
        'client' => [
            'driver' => 'sanctum',  // Ou 'token' si tu n’utilises pas Sanctum
            'provider' => 'clients',
            // 'hash' => false, // Optionnel selon ton driver
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | User Providers
    |--------------------------------------------------------------------------
    |
    | Définit comment les utilisateurs sont récupérés depuis la base.
    | Chaque provider utilise un modèle Eloquent ou un driver DB.
    | Ici on ajoute un provider 'clients'.
    |
    */

    'providers' => [
        'users' => [
            'driver' => 'eloquent',
            'model' => App\Models\User::class,
        ],

        'clients' => [
            'driver' => 'eloquent',
            'model' => App\Models\Client::class,
        ],

        // 'users' => [
        //     'driver' => 'database',
        //     'table' => 'users',
        // ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Resetting Passwords
    |--------------------------------------------------------------------------
    |
    | Si tu gères la réinitialisation de mot de passe, tu peux ajouter
    | une configuration spécifique par type d’utilisateur.
    | Pour l’instant, on laisse uniquement users.
    |
    */

    'passwords' => [
        'users' => [
            'provider' => 'users',
            'table' => 'password_resets',
            'expire' => 60,
            'throttle' => 60,
        ],

        // Si tu veux gérer les mots de passe clients séparément, crée un bloc 'clients' ici
    ],

    /*
    |--------------------------------------------------------------------------
    | Password Confirmation Timeout
    |--------------------------------------------------------------------------
    |
    | Combien de secondes avant que la confirmation de mot de passe expire.
    |
    */

    'password_timeout' => 10800,

];

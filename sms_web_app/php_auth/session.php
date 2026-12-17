<?php
require __DIR__ . '/auth.php';

if (empty($_SESSION['user'])) {
    respond(failure('AUTH_REQUIRED', 'Login required.'), 401);
}

respond(success('SESSION_ACTIVE', 'Session active.', ['user' => $_SESSION['user']]));

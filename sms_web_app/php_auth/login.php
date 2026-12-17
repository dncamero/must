<?php
require __DIR__ . '/auth.php';

$body = request_body();
$username = trim((string)($body['username'] ?? ''));
$password = (string)($body['password'] ?? '');

if ($username === '' || $password === '') {
    respond(failure('LOGIN_INVALID', 'Username and password are required.'), 400);
}

$users = read_users();
$user = find_user_by_username($users, $username);

if (!$user || ($user['status'] ?? 'Active') === 'Inactive' || !verify_user_password($password, (string)($user['passwordHash'] ?? ''))) {
    respond(failure('LOGIN_FAILED', 'Invalid username or password.'), 401);
}

session_regenerate_id(true);
$_SESSION['user'] = public_user($user);

respond(success('LOGIN_OK', 'Login successful.', ['user' => $_SESSION['user']]));

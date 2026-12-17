<?php
require __DIR__ . '/auth.php';

$body = request_body();
$name = trim((string)($body['name'] ?? ''));
$username = strtolower(trim((string)($body['username'] ?? '')));
$password = (string)($body['password'] ?? '');
$confirmPassword = (string)($body['confirmPassword'] ?? '');

if (strlen($name) < 2) {
    respond(failure('REGISTER_INVALID', 'Enter the full name of the user.'), 400);
}

if (!preg_match('/^[a-z0-9._-]{4,32}$/', $username)) {
    respond(failure('REGISTER_INVALID', 'Username must be 4-32 characters using letters, numbers, dot, underscore, or dash.'), 400);
}

if (strlen($password) < 6) {
    respond(failure('REGISTER_INVALID', 'Password must be at least 6 characters.'), 400);
}

if ($password !== $confirmPassword) {
    respond(failure('REGISTER_INVALID', 'Passwords do not match.'), 400);
}

$users = read_users();
if (find_user_by_username($users, $username)) {
    respond(failure('REGISTER_EXISTS', 'Username already exists.'), 409);
}

$user = [
    'id' => 'user-' . time() . '-' . bin2hex(random_bytes(3)),
    'name' => $name,
    'username' => $username,
    'role' => 'Operator',
    'status' => 'Active',
    'passwordHash' => make_password_hash($password),
    'createdAt' => date('Y-m-d H:i:s'),
];

$users[] = $user;
write_users($users);

respond(success('REGISTER_OK', 'Registration successful.', ['user' => public_user($user)]));

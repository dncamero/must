<?php
declare(strict_types=1);

session_start();

const USERS_FILE = __DIR__ . '/users.json';

header('Content-Type: application/json; charset=utf-8');

function respond(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_PRETTY_PRINT);
    exit;
}

function success(string $status, string $detail, array $extra = []): array
{
    return array_merge(['ok' => true, 'status' => $status, 'detail' => $detail], $extra);
}

function failure(string $status, string $detail): array
{
    return ['ok' => false, 'status' => $status, 'detail' => $detail];
}

function request_body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    $data = json_decode($raw, true);
    return is_array($data) ? $data : $_POST;
}

function read_users(): array
{
    if (!file_exists(USERS_FILE)) {
        file_put_contents(USERS_FILE, "[]\n");
    }
    $data = json_decode(file_get_contents(USERS_FILE) ?: '[]', true);
    return is_array($data) ? $data : [];
}

function write_users(array $users): void
{
    file_put_contents(USERS_FILE, json_encode($users, JSON_PRETTY_PRINT) . "\n", LOCK_EX);
}

function public_user(array $user): array
{
    return [
        'id' => $user['id'] ?? '',
        'name' => $user['name'] ?? '',
        'username' => $user['username'] ?? '',
        'role' => $user['role'] ?? 'Viewer',
        'status' => $user['status'] ?? 'Active',
    ];
}

function find_user_by_username(array $users, string $username): ?array
{
    foreach ($users as $user) {
        if (strtolower((string)($user['username'] ?? '')) === strtolower($username)) {
            return $user;
        }
    }
    return null;
}

function make_password_hash(string $password): string
{
    $salt = bin2hex(random_bytes(16));
    $iterations = 120000;
    $hash = hash_pbkdf2('sha256', $password, $salt, $iterations, 64, false);
    return 'pbkdf2$' . $iterations . '$' . $salt . '$' . $hash;
}

function verify_user_password(string $password, string $storedHash): bool
{
    if (substr($storedHash, 0, 7) === 'pbkdf2$') {
        $parts = explode('$', $storedHash);
        if (count($parts) !== 4) {
            return false;
        }
        [, $iterations, $salt, $expected] = $parts;
        $actual = hash_pbkdf2('sha256', $password, $salt, (int)$iterations, strlen($expected), false);
        return hash_equals($expected, $actual);
    }
    return password_verify($password, $storedHash);
}

function require_login(): array
{
    if (empty($_SESSION['user'])) {
        respond(failure('AUTH_REQUIRED', 'Login required.'), 401);
    }
    return $_SESSION['user'];
}

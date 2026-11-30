<?php
function exigirSessaoApi(): void
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    $sessionTimeout = isset($_SESSION['expires_timeout'])
        ? (int) $_SESSION['expires_timeout']
        : 0;
    $sessionExpiresAt = isset($_SESSION['expires_by'])
        ? (int) $_SESSION['expires_by']
        : 0;
    $sessionIp = $_SESSION['ip'] ?? null;
    $sessionUserAgent = $_SESSION['user_agent'] ?? null;
    $requestIp = $_SERVER['REMOTE_ADDR'] ?? null;
    $requestUserAgent = $_SERVER['HTTP_USER_AGENT'] ?? '';

    $validSession = !empty($_SESSION['username'])
        && $sessionTimeout > 0
        && $sessionExpiresAt > 0
        && is_string($sessionIp)
        && $sessionIp !== ''
        && is_string($sessionUserAgent)
        && is_string($requestIp)
        && $requestIp !== ''
        && is_string($requestUserAgent)
        && hash_equals($sessionIp, $requestIp)
        && hash_equals($sessionUserAgent, $requestUserAgent);

    if (!$validSession || time() >= $sessionExpiresAt) {
        $_SESSION = [];
        session_destroy();
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => 'Sessão inválida ou expirada.']);
        exit;
    }

    $_SESSION['expires_by'] = time() + $sessionTimeout;
}

function exigirAdministradorApi(): void
{
    if ((int) ($_SESSION['grupo'] ?? 0) !== 1) {
        http_response_code(403);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => 'Acesso restrito a administradores.']);
        exit;
    }
}

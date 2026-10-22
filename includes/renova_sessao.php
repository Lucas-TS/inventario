<?php
session_start();

header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
    exit;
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
    echo json_encode(['status' => 'error', 'message' => 'Session expired']);
    exit;
}

$_SESSION['expires_by'] = time() + $sessionTimeout;
http_response_code(200);
echo json_encode([
    'status' => 'success',
    'expires_by' => $_SESSION['expires_by'],
]);
?>

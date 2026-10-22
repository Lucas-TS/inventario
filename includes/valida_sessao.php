<?php
session_start();

// Verifica se está logado
if (empty($_SESSION['username'])) {
    header('Location: login.php');
    exit;
}

// Valida identidade e configuração da sessão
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

if ($sessionTimeout <= 0
    || $sessionExpiresAt <= 0
    || !is_string($sessionIp)
    || $sessionIp === ''
    || !is_string($sessionUserAgent)
    || !is_string($requestIp)
    || $requestIp === ''
    || !is_string($requestUserAgent)
    || !hash_equals($sessionIp, $requestIp)
    || !hash_equals($sessionUserAgent, $requestUserAgent)) {
    $_SESSION = [];
    session_destroy();
    header('Location: login.php');
    exit;
}

// Renova expiração
if (time() >= $sessionExpiresAt) {
    $_SESSION = [];
    session_destroy();
    header('Location: login.php?error=locked');
    exit;
}
$_SESSION['expires_by'] = time() + $sessionTimeout;
?>
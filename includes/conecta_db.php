<?php
$configPath = __DIR__ . '/db_config.local.php';
if (!is_file($configPath)) {
    error_log('Arquivo de configuração local do banco não encontrado.');
    http_response_code(500);
    exit('Configure o banco copiando includes/db_config.example.php para includes/db_config.local.php.');
}

$dbConfig = require $configPath;
if (!is_array($dbConfig)
    || !isset($dbConfig['host'], $dbConfig['username'], $dbConfig['password'], $dbConfig['database'])
    || !is_string($dbConfig['host'])
    || !is_string($dbConfig['username'])
    || !is_string($dbConfig['password'])
    || !is_string($dbConfig['database'])) {
    error_log('Configuração local do banco inválida.');
    http_response_code(500);
    exit('A configuração local do banco de dados é inválida.');
}

$servername = $dbConfig['host'];
$username = $dbConfig['username'];
$password = $dbConfig['password'];
$dbname = $dbConfig['database'];
unset($dbConfig);

$tabelasPermitidas = [
    'computadores',
    'lista_hd',
    'lista_impressora',
    'lista_monitor',
    'lista_office',
    'lista_placa_video',
    'lista_projetor',
    'lista_processador',
    'lista_so',
    'lista_ssd',
    'lista_switch',
    'lista_tv',
    'militares',
    'os_manutencao',
    'os_rede',
    'os_sistemas',
    'pg',
    'secao',
    'users',
];
$tabelasDesativaveis = array_values(array_diff($tabelasPermitidas, ['pg']));

// Cria a conexão
$conn = new mysqli($servername, $username, $password, $dbname);

// Verifica a conexão
if ($conn->connect_error) {
    die("Falha na conexão: " . $conn->connect_error);
}

if (!$conn->set_charset('utf8mb4')) {
    error_log('Falha ao configurar charset UTF-8: ' . $conn->error);
    http_response_code(500);
    exit('Falha ao configurar a conexão com o banco de dados.');
}

// Verifica se a tabela existe
if (isset($_POST['funcao']) && $_POST['funcao'] === 'teste' && isset($_POST['tabela'])) {
    $nomeTabela = $_POST['tabela'];
    if (!is_string($nomeTabela) || !in_array($nomeTabela, $tabelasPermitidas, true)) {
        echo 'false';
        $conn->close();
        exit;
    }

    $stmt = $conn->prepare(
        'SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?'
    );
    if ($stmt === false) {
        http_response_code(500);
        error_log('Falha ao preparar verificação de tabela: ' . $conn->error);
        $conn->close();
        exit;
    }

    $stmt->bind_param('s', $nomeTabela);
    $stmt->execute();
    $stmt->store_result();

    if ($stmt->num_rows > 0) {
        echo 'true';
    } else {
        echo 'false';
    }
    $stmt->close();
    $conn->close();
    exit;
}
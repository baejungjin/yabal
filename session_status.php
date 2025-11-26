<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

if (isset($_SESSION['user_id'])) {
    echo json_encode([
        'loggedIn' => true,
        'userId' => $_SESSION['user_id']
    ], JSON_UNESCAPED_UNICODE);
} else {
    echo json_encode([
        'loggedIn' => false
    ], JSON_UNESCAPED_UNICODE);
}

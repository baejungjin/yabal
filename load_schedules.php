<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => '로그인이 필요합니다.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$userId = $_SESSION['user_id'];
$schedulesFile = __DIR__ . '/schedules.json';

$userSchedules = [];

if (file_exists($schedulesFile)) {
    $all = json_decode(file_get_contents($schedulesFile), true);
    if (is_array($all)) {
        foreach ($all as $s) {
            if (($s['userId'] ?? null) === $userId) {
                $userSchedules[] = $s;
            }
        }
    }
}

$_SESSION['schedules'] = $userSchedules;

echo json_encode($userSchedules, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

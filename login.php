<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);
$id = isset($input['id']) ? trim($input['id']) : '';
$password = isset($input['password']) ? $input['password'] : '';

if ($id === '' || $password === '') {
    echo json_encode([
        'success' => false,
        'message' => 'ID와 비밀번호를 모두 입력해야 합니다.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$usersFile = __DIR__ . '/users.json';
if (!file_exists($usersFile)) {
    echo json_encode([
        'success' => false,
        'message' => '사용자 데이터 파일(users.json)이 존재하지 않습니다.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$users = json_decode(file_get_contents($usersFile), true);
if (!is_array($users)) {
    $users = [];
}

$valid = false;
foreach ($users as $user) {
    if (($user['id'] ?? '') === $id && ($user['password'] ?? '') === $password) {
        $valid = true;
        break;
    }
}

if (!$valid) {
    echo json_encode([
        'success' => false,
        'message' => 'ID 또는 비밀번호가 올바르지 않습니다.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$_SESSION['user_id'] = $id;

$schedulesFile = __DIR__ . '/schedules.json';
$userSchedules = [];

if (file_exists($schedulesFile)) {
    $all = json_decode(file_get_contents($schedulesFile), true);
    if (is_array($all)) {
        foreach ($all as $s) {
            if (($s['userId'] ?? null) === $id) {
                $userSchedules[] = $s;
            }
        }
    }
}

$_SESSION['schedules'] = $userSchedules;

echo json_encode([
    'success' => true,
    'userId' => $id
], JSON_UNESCAPED_UNICODE);

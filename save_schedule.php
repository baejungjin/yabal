<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
clearstatcache();

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => '일정을 저장하려면 로그인이 필요합니다.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || empty($data['title']) || empty($data['date'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => '날짜와 제목은 필수 입력 항목입니다.']);
    exit;
}

$data['userId'] = $_SESSION['user_id'];
$is_new_schedule = empty($data['id']);

// #1 [수정] 일정 수정 기능 개선 – 날짜 수정 가능하도록 date 필드 처리 추가
if ($is_new_schedule) {
    $data['id'] = uniqid('schedule_');
}

$file = __DIR__ . '/schedules.json';

if (file_exists($file) && !is_writable($file)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => '서버 파일 쓰기 권한이 없습니다.']);
    exit;
}

$all_schedules = file_exists($file) ? json_decode(file_get_contents($file), true) : [];
if (!is_array($all_schedules)) {
    $all_schedules = [];
}

$found_key = null;
foreach ($all_schedules as $key => $schedule) {
    if (isset($schedule['id']) && $schedule['id'] === $data['id']) {
        $found_key = $key;
        break;
    }
}

if ($found_key !== null) {
    $all_schedules[$found_key] = $data;
} else {
    $all_schedules[] = $data;
}

file_put_contents($file, json_encode(array_values($all_schedules), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

if (!isset($_SESSION['schedules']) || !is_array($_SESSION['schedules'])) {
    $_SESSION['schedules'] = [];
}
$session_found_key = null;
foreach ($_SESSION['schedules'] as $key => $schedule) {
    if (isset($schedule['id']) && $schedule['id'] === $data['id']) {
        $session_found_key = $key;
        break;
    }
}

if ($session_found_key !== null) {
    $_SESSION['schedules'][$session_found_key] = $data;
} else {
    $_SESSION['schedules'][] = $data;
}

echo json_encode(['success' => true]);
?>

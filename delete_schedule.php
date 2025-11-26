<?php
// #1 [보완] 삭제 API 엔드포인트 파일 생성 – 일정 삭제 기능 구현 (원래 삭제 기능 없었음)
session_start();
header('Content-Type: application/json; charset=utf-8');
clearstatcache();

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => '일정을 삭제하려면 로그인이 필요합니다.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || empty($data['id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => '일정 ID가 필요합니다.']);
    exit;
}

$scheduleId = $data['id'];
$userId = $_SESSION['user_id'];
$file = __DIR__ . '/schedules.json';

if (!file_exists($file)) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => '일정 파일을 찾을 수 없습니다.']);
    exit;
}

if (!is_writable($file)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => '서버 파일 쓰기 권한이 없습니다. 파일 권한을 확인해주세요.']);
    exit;
}

$all_schedules = json_decode(file_get_contents($file), true);
if (!is_array($all_schedules)) {
    $all_schedules = [];
}

$found_index = null;
foreach ($all_schedules as $index => $schedule) {
    if (isset($schedule['id']) && $schedule['id'] === $scheduleId) {
        if (($schedule['userId'] ?? null) !== $userId) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => '다른 사용자의 일정은 삭제할 수 없습니다.']);
            exit;
        }
        $found_index = $index;
        break;
    }
}

if ($found_index === null) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => '삭제할 일정을 찾을 수 없습니다.']);
    exit;
}

// #2 [보완] 배열에서 일정 삭제 및 재인덱싱 처리 – array_splice와 array_values로 빈 요소 제거하여 JSON 구조 유지
array_splice($all_schedules, $found_index, 1);

$result = file_put_contents($file, json_encode(array_values($all_schedules), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
if ($result === false) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => '파일 저장에 실패했습니다. 파일 권한을 확인해주세요.']);
    exit;
}

// #3 [보완] 세션에서도 일정 삭제 처리 – JSON 파일과 세션 데이터 동기화
if (isset($_SESSION['schedules']) && is_array($_SESSION['schedules'])) {
    $_SESSION['schedules'] = array_values(array_filter($_SESSION['schedules'], function($s) use ($scheduleId) {
        return ($s['id'] ?? null) !== $scheduleId;
    }));
}

echo json_encode(['success' => true]);
?>


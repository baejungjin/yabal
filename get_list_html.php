<?php
session_start();
header('Content-Type: text/html; charset=utf-8');

if (!isset($_SESSION['user_id'])) {
    echo '<li>로그인 후 일정을 확인할 수 있습니다.</li>';
    exit;
}

$userId = $_SESSION['user_id'];

$schedulesFile = __DIR__ . '/schedules.json';
$userSchedules = [];

if (isset($_SESSION['schedules']) && is_array($_SESSION['schedules'])) {
    $userSchedules = $_SESSION['schedules'];
} else {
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
}

usort($userSchedules, function ($a, $b) {
    return strcmp($a['date'], $b['date']);
});

if (empty($userSchedules)) {
    echo '<li>등록된 일정이 없습니다.</li>';
    exit;
}

foreach ($userSchedules as $s) {
    $id = htmlspecialchars($s['id'] ?? '', ENT_QUOTES, 'UTF-8');
    $date = htmlspecialchars($s['date'] ?? '', ENT_QUOTES, 'UTF-8');
    $title = htmlspecialchars($s['title'] ?? '', ENT_QUOTES, 'UTF-8');
    $category = htmlspecialchars($s['category'] ?? '', ENT_QUOTES, 'UTF-8');
    $priority = htmlspecialchars($s['priority'] ?? '', ENT_QUOTES, 'UTF-8');

    echo '<li data-id="' . $id . '" class="schedule-list-item">';
    echo '<div class="info">';
    echo '<strong>' . $date . '</strong> ';
    echo '[' . $category . '] ';
    echo $title . ' ';
    echo '(중요도: ' . $priority . ')';
    echo '</div>';
    echo '<div class="list-buttons">';
    echo '<button type="button" class="edit-btn">수정</button>';
    // #1 [보완] 일정 목록에 삭제 버튼 추가 – 목록에서 직접 일정 삭제 가능하도록 개선 (원래 삭제 기능 없었음)
    echo '<button type="button" class="delete-btn">삭제</button>';
    echo '</div>';
    echo '</li>';
}

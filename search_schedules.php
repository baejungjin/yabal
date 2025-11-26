<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode([
        'html' => '<li>로그인이 필요합니다.</li>',
        'dates' => [],
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$userId = $_SESSION['user_id'];

$keyword = isset($_GET['keyword']) ? trim($_GET['keyword']) : '';
$category = isset($_GET['category']) ? trim($_GET['category']) : '';
$priority = isset($_GET['priority']) ? trim($_GET['priority']) : '';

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
}

$results = [];
foreach ($userSchedules as $s) {
    $ok = true;

    if ($category !== '' && ($s['category'] ?? '') !== $category) {
        $ok = false;
    }

    if ($priority !== '' && ($s['priority'] ?? '') !== $priority) {
        $ok = false;
    }

    if ($keyword !== '') {
        $title = $s['title'] ?? '';
        $content = $s['content'] ?? '';
        if (mb_strpos($title, $keyword) === false && mb_strpos($content, $keyword) === false) {
            $ok = false;
        }
    }

    if ($ok) {
        $results[] = $s;
    }
}

usort($results, function ($a, $b) {
    return strcmp($a['date'], $b['date']);
});

if (empty($results)) {
    $html = '<li>검색 결과가 없습니다.</li>';
    $dates = [];
} else {
    $htmlParts = [];
    $dates = [];

    foreach ($results as $s) {
        $id = htmlspecialchars($s['id'] ?? '', ENT_QUOTES, 'UTF-8');
        $date = htmlspecialchars($s['date'] ?? '', ENT_QUOTES, 'UTF-8');
        $title = htmlspecialchars($s['title'] ?? '', ENT_QUOTES, 'UTF-8');
        $categoryText = htmlspecialchars($s['category'] ?? '', ENT_QUOTES, 'UTF-8');
        $priorityText = htmlspecialchars($s['priority'] ?? '', ENT_QUOTES, 'UTF-8');

        $dates[] = $s['date'] ?? '';

        $htmlParts[] =
            '<li data-id="' . $id . '">' .
                '<div class="info">' .
                    '<strong>' . $date . '</strong> ' .
                    '[' . $categoryText . '] ' .
                    $title . ' ' .
                    '(중요도: ' . $priorityText . ')' .
                '</div>' .
                '<button type="button" class="edit-btn">수정</button>' .
            '</li>';
    }

    $html = implode('', $htmlParts);
    $dates = array_values(array_unique($dates));
}

echo json_encode([
    'html' => $html,
    'dates' => $dates
], JSON_UNESCAPED_UNICODE);

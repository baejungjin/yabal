<?php
header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);
$id = isset($input['id']) ? trim($input['id']) : '';
$password = isset($input['password']) ? $input['password'] : '';
$passwordConfirm = isset($input['passwordConfirm']) ? $input['passwordConfirm'] : '';

if ($id === '' || $password === '' || $passwordConfirm === '') {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'ID와 비밀번호를 모두 입력해야 합니다.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if (strlen($password) < 4) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => '비밀번호는 4자 이상이어야 합니다.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($password !== $passwordConfirm) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => '비밀번호가 일치하지 않습니다.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$usersFile = __DIR__ . '/users.json';

if (!file_exists($usersFile)) {
    file_put_contents($usersFile, '[]');
}

if (!is_readable($usersFile) || !is_writable($usersFile)) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => '서버 파일 처리 중 오류가 발생했습니다. (파일 권한 확인 필요)'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$users = json_decode(file_get_contents($usersFile), true);
if (!is_array($users)) {
    $users = [];
}

foreach ($users as $user) {
    if (isset($user['id']) && $user['id'] === $id) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'message' => '이미 사용 중인 ID입니다.'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

$newUser = [
    'id' => $id,
    'password' => $password
];
$users[] = $newUser;

if (file_put_contents($usersFile, json_encode($users, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) === false) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => '회원가입 처리 중 파일 저장에 실패했습니다.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
?>

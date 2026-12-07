<?php
session_start();
require_once "db.php";

header("Content-Type: application/json");

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please log in again."
    ]);
    exit;
}

$stmt = $pdo->prepare(
    "SELECT first_name, last_name, email, role, phone,
            ai_learning_preference
     FROM users
     WHERE id = :id
     LIMIT 1"
);

$stmt->execute([
    "id" => $_SESSION["user_id"]
]);

$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    http_response_code(404);
    echo json_encode([
        "success" => false,
        "message" => "Account not found."
    ]);
    exit;
}

echo json_encode([
    "success" => true,
    "user" => $user
]);
?>
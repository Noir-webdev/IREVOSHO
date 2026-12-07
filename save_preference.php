<?php
session_start();
require_once "db.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Invalid request."
    ]);
    exit;
}

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please log in again."
    ]);
    exit;
}

$preference = $_POST["preference"] ?? "";

$allowed = [
    "text_video",
    "text_only",
    "video_voice"
];

if (!in_array($preference, $allowed, true)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid learning preference."
    ]);
    exit;
}

$stmt = $pdo->prepare(
    "UPDATE users
     SET ai_learning_preference = :preference
     WHERE id = :id"
);

$stmt->execute([
    "preference" => $preference,
    "id" => $_SESSION["user_id"]
]);

echo json_encode([
    "success" => true,
    "message" => "Learning preference saved."
]);
?>
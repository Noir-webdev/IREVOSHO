<?php
session_start();
require_once "db.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request."]);
    exit;
}

$email = trim($_POST["email"] ?? "");
$password = $_POST["password"] ?? "";

if ($email === "" || $password === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Enter your email and password."]);
    exit;
}

$stmt = $pdo->prepare(
    "SELECT id, first_name, last_name, email, password_hash, role, status
     FROM users
     WHERE email = :email
     LIMIT 1"
);

$stmt->execute(["email" => $email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($password, $user["password_hash"])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Incorrect email or password."]);
    exit;
}

if ($user["status"] !== "active") {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Your account is not active."]);
    exit;
}

session_regenerate_id(true);

$_SESSION["user_id"] = $user["id"];
$_SESSION["first_name"] = $user["first_name"];
$_SESSION["last_name"] = $user["last_name"];
$_SESSION["role"] = $user["role"];

$update = $pdo->prepare(
    "UPDATE users SET last_login_at = NOW() WHERE id = :id"
);
$update->execute(["id" => $user["id"]]);

echo json_encode([
    "success" => true,
    "message" => "Login successful.",
    "user" => [
        "name" => $user["first_name"] . " " . $user["last_name"],
        "role" => $user["role"]
    ]
]);
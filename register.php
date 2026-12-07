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

$first_name = trim($_POST["first_name"] ?? "");
$last_name = trim($_POST["last_name"] ?? "");
$other_names = trim($_POST["other_names"] ?? "");
$email = strtolower(trim($_POST["email"] ?? ""));
$password = $_POST["password"] ?? "";
$confirm_password = $_POST["confirm_password"] ?? "";
$role = strtolower(trim($_POST["role"] ?? "student"));

if ($first_name === "" || $last_name === "" ||
    $email === "" || $password === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Please complete all required fields."
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Enter a valid email address."
    ]);
    exit;
}

if (strlen($password) < 8) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Password must contain at least 8 characters."
    ]);
    exit;
}
// ADD THE CONFIRMATION CHECK HERE
if ($password !== $confirm_password) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Your passwords do not match."
    ]);
    exit;
}
if (!in_array($role, ["student", "lecturer"], true)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid account role."
    ]);
    exit;
}

$check = $pdo->prepare(
    "SELECT id FROM users WHERE email = :email LIMIT 1"
);
$check->execute(["email" => $email]);

if ($check->fetch()) {
    http_response_code(409);
    echo json_encode([
        "success" => false,
        "message" => "An account with this email already exists."
    ]);
    exit;
}

$password_hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare(
    "INSERT INTO users
    (first_name, last_name, other_names, email, password_hash, role, status)
    VALUES
    (:first_name, :last_name, :other_names, :email, :password_hash, :role, 'active')"
);

$stmt->execute([
    "first_name" => $first_name,
    "last_name" => $last_name,
    "other_names" => $other_names ?: null,
    "email" => $email,
    "password_hash" => $password_hash,
    "role" => $role
]);

echo json_encode([
    "success" => true,
    "message" => "Your IREVOSHO account has been created."
]);
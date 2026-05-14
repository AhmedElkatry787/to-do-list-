<?php
header("Content-Type: application/json");
require_once "db.php";

$data  = json_decode(file_get_contents("php://input"), true);
$title = trim($data["title"] ?? "");

if ($title === "") {
    echo json_encode(["success" => false, "error" => "Title is required"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO tasks (title) VALUES (?)");
$stmt->bind_param("s", $title);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "id" => $conn->insert_id]);
} else {
    echo json_encode(["success" => false, "error" => "Failed to add"]);
}

$stmt->close();
?>

<?php
header("Content-Type: application/json");
require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);
$id   = intval($data["id"] ?? 0);

if ($id === 0) {
    echo json_encode(["success" => false, "error" => "Invalid ID"]);
    exit;
}

$stmt = $conn->prepare("UPDATE tasks SET done = IF(done=1, 0, 1) WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "error" => "Failed to update"]);
}

$stmt->close();
?>

<?php
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

$user_id = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $type = $data['type'] ?? '';
    $title = $data['title'] ?? '';
    $description = $data['description'] ?? '';
    $location = $data['location'] ?? '';
    $status = in_array($data['status'], ['lost', 'found']) ? $data['status'] : 'lost';
    $contact = $data['contact'] ?? '';

    $stmt = $pdo->prepare("
        INSERT INTO items (user_id, type, title, description, location, status, contact)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([$user_id, $type, $title, $description, $location, $status, $contact]);

    // Add notification
    $notif = $pdo->prepare("
        INSERT INTO notifications (user_id, message, type, details)
        VALUES (?, ?, ?, ?)
    ");
    $details = json_encode([
        'itemTitle' => $title,
        'itemType' => $type,
        'location' => $location,
        'action' => ($status === 'lost') ? 'Lost Item Reported' : 'Found Item Reported',
        'contact' => $contact
    ]);
    $notif->execute([$user_id, "Item \"$title\" reported successfully!", 'success', $details]);

    echo json_encode(['success' => 'Item added']);
}
elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $filter = $_GET['filter'] ?? 'all';
    $category = $_GET['category'] ?? null;

    $sql = "SELECT * FROM items WHERE 1=1";
    $params = [];

    if ($filter === 'lost') {
        $sql .= " AND status = 'lost' AND returned = FALSE";
    } elseif ($filter === 'found') {
        $sql .= " AND status = 'found' AND returned = FALSE";
    } elseif ($filter === 'returned') {
        $sql .= " AND returned = TRUE";
    } elseif ($filter === 'all') {
        $sql .= " AND returned = FALSE";
    }

    if ($category) {
        $sql .= " AND type = ?";
        $params[] = $category;
    }

    $sql .= " ORDER BY created_at DESC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Add owner email
    foreach ($items as &$item) {
        $item['owner'] = $_SESSION['email'];
    }

    echo json_encode($items);
}
elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    parse_str(file_get_contents("php://input"), $delete_vars);
    $id = (int)($delete_vars['id'] ?? 0);

    // Verify ownership
    $stmt = $pdo->prepare("SELECT user_id FROM items WHERE id = ?");
    $stmt->execute([$id]);
    $item = $stmt->fetch();
    if (!$item || $item['user_id'] != $user_id) {
        http_response_code(403);
        echo json_encode(['error' => 'Not authorized']);
        exit();
    }

    $stmt = $pdo->prepare("DELETE FROM items WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode(['success' => 'Item removed']);
}
elseif (isset($_GET['mark_returned'])) {
    $id = (int)$_GET['mark_returned'];

    $stmt = $pdo->prepare("SELECT user_id FROM items WHERE id = ?");
    $stmt->execute([$id]);
    $item = $stmt->fetch();
    if (!$item || $item['user_id'] != $user_id) {
        http_response_code(403);
        echo json_encode(['error' => 'Not authorized']);
        exit();
    }

    $stmt = $pdo->prepare("UPDATE items SET returned = TRUE WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode(['success' => 'Item marked as returned']);
}
?>
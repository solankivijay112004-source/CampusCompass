<?php
// Database configuration
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'reunite_lost_found';

// Create connection
try {
    // First connect to MySQL server without specifying database
    $pdo = new PDO("mysql:host=$host", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create database if it doesn't exist
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$database` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    
    // Connect to the specific database
    $pdo = new PDO("mysql:host=$host;dbname=$database;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "<h2>Database Setup Successful!</h2>";
    echo "<p>Database '$database' created successfully.</p>";
    
    // Create users table
    $createUsersTable = "
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        phone VARCHAR(20),
        profile_image VARCHAR(255),
        points INT DEFAULT 0,
        badges JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )";
    
    $pdo->exec($createUsersTable);
    echo "<p>✓ Users table created successfully.</p>";
    
    // Create items table
    $createItemsTable = "
    CREATE TABLE IF NOT EXISTS items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        type ENUM('electronics', 'accessories', 'documents', 'clothing', 'keys', 'wallet', 'other') NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        location VARCHAR(255) NOT NULL,
        status ENUM('lost', 'found') NOT NULL,
        contact VARCHAR(255),
        image_path VARCHAR(255),
        ai_match_score DECIMAL(5,2) DEFAULT 0.00,
        is_returned BOOLEAN DEFAULT FALSE,
        returned_to_user_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (returned_to_user_id) REFERENCES users(id) ON DELETE SET NULL
    )";
    
    $pdo->exec($createItemsTable);
    echo "<p>✓ Items table created successfully.</p>";
    
    // Create notifications table
    $createNotificationsTable = "
    CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type ENUM('info', 'success', 'warning', 'error', 'match') DEFAULT 'info',
        is_read BOOLEAN DEFAULT FALSE,
        related_item_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (related_item_id) REFERENCES items(id) ON DELETE SET NULL
    )";
    
    $pdo->exec($createNotificationsTable);
    echo "<p>✓ Notifications table created successfully.</p>";
    
    // Create matches table for AI matching
    $createMatchesTable = "
    CREATE TABLE IF NOT EXISTS matches (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lost_item_id INT NOT NULL,
        found_item_id INT NOT NULL,
        match_score DECIMAL(5,2) NOT NULL,
        is_confirmed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (lost_item_id) REFERENCES items(id) ON DELETE CASCADE,
        FOREIGN KEY (found_item_id) REFERENCES items(id) ON DELETE CASCADE
    )";
    
    $pdo->exec($createMatchesTable);
    echo "<p>✓ Matches table created successfully.</p>";
    
    // Insert sample data
    $sampleUsers = [
        ['alex.morgan@example.com', password_hash('password123', PASSWORD_DEFAULT), 'Alex', 'Morgan', '+1234567890', 24, '["Good Samaritan", "Eagle Eye", "Campus Hero"]'],
        ['jane.smith@example.com', password_hash('password123', PASSWORD_DEFAULT), 'Jane', 'Smith', '+1234567891', 15, '["Good Samaritan"]'],
        ['mike.jones@example.com', password_hash('password123', PASSWORD_DEFAULT), 'Mike', 'Jones', '+1234567892', 8, '[]']
    ];
    
    $stmt = $pdo->prepare("INSERT IGNORE INTO users (email, password, first_name, last_name, phone, points, badges) VALUES (?, ?, ?, ?, ?, ?, ?)");
    foreach ($sampleUsers as $user) {
        $stmt->execute($user);
    }
    echo "<p>✓ Sample users inserted successfully.</p>";
    
    // Insert sample items
    $sampleItems = [
        [1, 'wallet', 'Black Leather Wallet', 'Found near Central Park on June 15. Contains ID and credit cards.', 'Central Park', 'found', 'alex.morgan@example.com', 'wallet1.jpg', 92.5],
        [2, 'electronics', 'Wireless Headphones', 'Black Sony WH-1000XM4 headphones found in Library.', 'University Library', 'found', 'jane.smith@example.com', 'headphones1.jpg', 87.2],
        [3, 'accessories', 'Silver Watch', 'Vintage silver watch with leather strap lost at the mall.', 'Downtown Mall', 'lost', 'mike.jones@example.com', 'watch1.jpg', 78.9]
    ];
    
    $stmt = $pdo->prepare("INSERT IGNORE INTO items (user_id, type, title, description, location, status, contact, image_path, ai_match_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    foreach ($sampleItems as $item) {
        $stmt->execute($item);
    }
    echo "<p>✓ Sample items inserted successfully.</p>";
    
    // Insert sample notifications
    $sampleNotifications = [
        [1, 'Item Reported Successfully', 'Your item "Black Leather Wallet" has been reported successfully!', 'success', 1],
        [2, 'AI Match Found', 'We found a potential match for your lost item!', 'match', 2],
        [3, 'Welcome to Reunite', 'Welcome to Reunite! Start reporting items to help others.', 'info', NULL]
    ];
    
    $stmt = $pdo->prepare("INSERT IGNORE INTO notifications (user_id, title, message, type, related_item_id) VALUES (?, ?, ?, ?, ?)");
    foreach ($sampleNotifications as $notification) {
        $stmt->execute($notification);
    }
    echo "<p>✓ Sample notifications inserted successfully.</p>";
    
    echo "<h3>Setup Complete!</h3>";
    echo "<p>Your Reunite Lost & Found database is ready to use.</p>";
    echo "<p><strong>Sample Login Credentials:</strong></p>";
    echo "<ul>";
    echo "<li>Email: alex.morgan@example.com | Password: password123</li>";
    echo "<li>Email: jane.smith@example.com | Password: password123</li>";
    echo "<li>Email: mike.jones@example.com | Password: password123</li>";
    echo "</ul>";
    
} catch(PDOException $e) {
    echo "<h2>Database Setup Error!</h2>";
    echo "<p>Error: " . $e->getMessage() . "</p>";
    echo "<p>Please check your MySQL server is running and credentials are correct.</p>";
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Database Setup - Reunite</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body { background: linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%); min-height: 100vh; padding: 20px; }
        .container { max-width: 800px; margin: 0 auto; }
        .card { border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .card-header { background: linear-gradient(to right, #6C63FF, #4A44B5); color: white; border-radius: 15px 15px 0 0 !important; }
    </style>
</head>
<body>
    <div class="container">
        <div class="card">
            <div class="card-header text-center">
                <h2><i class="fas fa-database me-2"></i>Reunite Database Setup</h2>
            </div>
            <div class="card-body">
                <?php
                // Database setup code is above
                ?>
                <div class="mt-4">
                    <a href="reunite_index.html" class="btn btn-primary">Go to Application</a>
                </div>
            </div>
        </div>
    </div>
</body>
</html>

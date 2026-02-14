<?php
header('Content-Type: application/json');

$uploadDir = 'uploads/';
$maxFileSize = 100 * 1024 * 1024* 1024; // 100MB in bytes

// Handle Gallery Fetch (Check this BEFORE the method check if possible, or allow GET)
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['action']) && $_GET['action'] === 'list') {
    $files = [];
    if (is_dir($uploadDir)) {
        $scan = scandir($uploadDir);
        foreach ($scan as $file) {
            if ($file === '.' || $file === '..') continue;
            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            $files[] = [
                'name' => $file,
                'url' => $uploadDir . $file,
                'type' => $ext
            ];
        }
    }
    echo json_encode(['status' => 'success', 'files' => array_reverse($files)]);
    exit;
}

// Check if request is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method']);
    exit;
}

// Check if uploads directory exists, if not create it
if (!is_dir($uploadDir)) {
    if (!mkdir($uploadDir, 0755, true)) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to create upload directory']);
        exit;
    }
}

// Check if file is uploaded
if (!isset($_FILES['file']) || $_FILES['file']['error'] === UPLOAD_ERR_NO_FILE) {
    echo json_encode(['status' => 'error', 'message' => 'No file selected']);
    exit;
}

$file = $_FILES['file'];

// Check for upload errors
if ($file['error'] !== UPLOAD_ERR_OK) {
    $errorMessage = 'Upload failed';
    switch ($file['error']) {
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE:
            $errorMessage = 'File is too large (server limit)';
            break;
        case UPLOAD_ERR_PARTIAL:
            $errorMessage = 'File was only partially uploaded';
            break;
        case UPLOAD_ERR_NO_TMP_DIR:
            $errorMessage = 'Missing temporary folder';
            break;
        case UPLOAD_ERR_CANT_WRITE:
            $errorMessage = 'Failed to write file to disk';
            break;
    }
    echo json_encode(['status' => 'error', 'message' => $errorMessage]);
    exit;
}

// Check file size 
if ($file['size'] > $maxFileSize) {
    echo json_encode(['status' => 'error', 'message' => 'File exceeds 100 GB limit']);
    exit;
}

// Generate unique filename
$originalName = pathinfo($file['name'], PATHINFO_FILENAME);
$fileExtension = pathinfo($file['name'], PATHINFO_EXTENSION);
$cleanName = preg_replace("/[^a-zA-Z0-9]/", "_", $originalName);
$newFileName = $cleanName . '_' . uniqid() . '.' . $fileExtension;
$destination = $uploadDir . $newFileName;

// Move uploaded file
if (move_uploaded_file($file['tmp_name'], $destination)) {
    echo json_encode([
        'status' => 'success',
        'message' => 'File uploaded successfully',
        'file' => $newFileName
    ]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to move uploaded file']);
}
?>
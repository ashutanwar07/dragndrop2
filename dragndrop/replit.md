# File Drop Manager

## Overview
A file upload and gallery application built with PHP backend and vanilla HTML/CSS/JS frontend. Users can drag-and-drop or browse to upload files, which appear in a sidebar gallery.

## Architecture
- **Frontend**: Static HTML (`index.html`), CSS (`style.css`), and JavaScript (`script.js`)
- **Backend**: PHP (`upload.php`) handles file uploads and gallery listing
- **Server**: Node.js (`server/index.ts`) spawns PHP's built-in development server on port 5000
- **Storage**: Uploaded files are saved to the `uploads/` directory on disk

## Key Files
- `index.html` - Main page with upload form and gallery sidebar
- `upload.php` - PHP handler for file upload (POST) and file listing (GET with `?action=list`)
- `script.js` - Client-side drag-and-drop and upload logic
- `style.css` - Styling
- `server/index.ts` - Node.js wrapper that starts PHP server
- `php.ini` - PHP config for large file upload limits

## Running
The app runs via the "Start application" workflow which executes `npx tsx server/index.ts`, spawning the PHP server on port 5000.

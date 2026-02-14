document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('fileInput');
    const fileInfo = document.getElementById('fileInfo');
    const fileNameDisplay = document.getElementById('fileName');
    const uploadBtn = document.getElementById('uploadBtn');
    const messageDisplay = document.getElementById('message');
    const gallery = document.getElementById('gallery');

    let selectedFile = null;

    // Load gallery on start
    fetchGallery();

    // Click on drop zone to trigger file input
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        if (fileInput.files.length) {
            updateFile(fileInput.files[0]);
        }
    });

    // Drag events
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drop-zone--over');
    });

    ['dragleave', 'dragend'].forEach(type => {
        dropZone.addEventListener(type, () => {
            dropZone.classList.remove('drop-zone--over');
        });
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drop-zone--over');

        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            updateFile(e.dataTransfer.files[0]);
        }
    });

    function updateFile(file) {
        selectedFile = file;
        fileNameDisplay.textContent = file.name;
        fileInfo.style.display = 'block';
        messageDisplay.textContent = '';
        messageDisplay.className = 'message';
    }

    uploadBtn.addEventListener('click', () => {
        if (!selectedFile) {
            showMessage('Please select a file first.', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('file', selectedFile);

        uploadBtn.textContent = 'Uploading...';
        uploadBtn.disabled = true;

        fetch('upload.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                showMessage(data.message, 'success');
                fetchGallery(); // Refresh gallery
                
                // Clear state
                selectedFile = null;
                fileInfo.style.display = 'none';
                fileInput.value = '';
            } else {
                showMessage(data.message || 'Upload failed.', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('Upload failed. Check if file is too large.', 'error');
        })
        .finally(() => {
            uploadBtn.textContent = 'Upload / Send';
            uploadBtn.disabled = false;
        });
    });

    function fetchGallery() {
        fetch('upload.php?action=list')
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success' && data.files.length > 0) {
                gallery.innerHTML = '';
                data.files.forEach(file => {
                    const item = document.createElement('div');
                    item.className = 'gallery-item';
                    item.title = file.name;
                    
                    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(file.type);
                    if (isImage) {
                        const img = document.createElement('img');
                        img.src = file.url;
                        img.alt = file.name;
                        item.appendChild(img);
                    } else {
                        const icon = document.createElement('span');
                        icon.className = 'file-icon';
                        icon.textContent = file.type || 'file';
                        item.appendChild(icon);
                    }

                    item.onclick = () => window.open(file.url, '_blank');
                    gallery.appendChild(item);
                });
            } else if (data.files && data.files.length === 0) {
                gallery.innerHTML = '<p class="empty-msg">No uploads yet</p>';
            }
        });
    }

    function showMessage(msg, type) {
        messageDisplay.textContent = msg;
        messageDisplay.className = `message ${type}`;
    }
});
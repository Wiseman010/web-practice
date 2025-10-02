// This file contains the JavaScript functionality for the Facebook video downloader application.

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('video-url-form');
    const urlInput = document.getElementById('video-url');
    const errorMessage = document.getElementById('error-message');

    form.addEventListener('submit', function(event) {
        event.preventDefault();
        const videoUrl = urlInput.value.trim();

        if (validateUrl(videoUrl)) {
            // Redirect to download page with the video URL
            window.location.href = `download.html?url=${encodeURIComponent(videoUrl)}`;
        } else {
            errorMessage.textContent = 'Please enter a valid Facebook video URL.';
        }
    });

    function validateUrl(url) {
        const facebookUrlPattern = /^(https?:\/\/)?(www\.)?(facebook\.com|fb\.watch)\/.+$/;
        return facebookUrlPattern.test(url);
    }
});
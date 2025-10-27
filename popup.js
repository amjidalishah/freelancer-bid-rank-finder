// Freelancer Bid Rank Finder - Popup Script
document.addEventListener('DOMContentLoaded', function () {
    updateStatus();
});

function updateStatus() {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]) {
            const url = tabs[0].url;
            const statusDiv = document.getElementById('status');
            const statusDetailDiv = document.getElementById('statusDetail');

            if (url.includes('freelancer.com') &&
                url.includes('/proposals') &&
                url.includes('bidCreated=true')) {

                statusDiv.classList.add('active');
                statusDiv.querySelector('.status-text').textContent = 'Active on Freelancer!';
                statusDetailDiv.textContent = 'Extension is working on this proposals page';
            } else if (url.includes('freelancer.com')) {
                statusDiv.classList.remove('active');
                statusDiv.querySelector('.status-text').textContent = 'On Freelancer.com';
                statusDetailDiv.textContent = 'Navigate to a proposals page with bidCreated=true';
            } else {
                statusDiv.classList.remove('active');
                statusDiv.querySelector('.status-text').textContent = 'Not on Freelancer.com';
                statusDetailDiv.textContent = 'Go to a Freelancer proposals page to use this extension';
            }
        }
    });
}

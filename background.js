// Freelancer Bid Rank Finder - Background Script
chrome.runtime.onInstalled.addListener(() => {
    console.log('Freelancer Bid Rank Finder extension installed');
});

// Listen for tab updates to inject content script on relevant pages
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // Only inject when the page is fully loaded
    if (changeInfo.status === 'complete' && tab.url) {
        // Check if this is a Freelancer proposals page with bidCreated parameter
        if (tab.url.includes('freelancer.com') &&
            tab.url.includes('/proposals') &&
            tab.url.includes('bidCreated=true')) {

            console.log('Detected Freelancer proposals page with bidCreated=true');

            // Inject the content script
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content.js']
            }).catch(error => {
                console.log('Could not inject script:', error);
            });
        }
    }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getTabInfo') {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                sendResponse({
                    url: tabs[0].url,
                    title: tabs[0].title
                });
            }
        });
        return true; // Keep the message channel open for async response
    }
});

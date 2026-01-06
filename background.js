// Background service worker for the Tab Manager extension
// This runs in the background and can handle events

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Tab Manager extension installed');
});

// Listen for tab updates and store tab count
chrome.tabs.onCreated.addListener(() => {
  updateTabCount();
});

chrome.tabs.onRemoved.addListener(() => {
  updateTabCount();
});

// Update badge with tab count
async function updateTabCount() {
  const tabs = await chrome.tabs.query({});
  const count = tabs.length.toString();
  
  // Set badge text (optional - shows count on extension icon)
  chrome.action.setBadgeText({ text: count });
  chrome.action.setBadgeBackgroundColor({ color: '#ffc401' });
}

// Initialize badge on startup
updateTabCount();



// Get all tabs when popup opens
async function getAllTabs() {
  return await chrome.tabs.query({});
}

// Display tabs in the list
async function displayTabs(tabs) {
  const tabsList = document.getElementById('tabsList');
  const tabCount = document.getElementById('tabCount');
  
  tabsList.innerHTML = '';
  tabCount.textContent = tabs.length;

  tabs.forEach(tab => {
    const tabItem = createTabElement(tab);
    tabsList.appendChild(tabItem);
  });
}

// Create a single tab element
function createTabElement(tab) {
  const tabItem = document.createElement('div');
  tabItem.className = 'tab-item';
  tabItem.dataset.tabId = tab.id;
  tabItem.dataset.title = tab.title.toLowerCase();
  tabItem.dataset.url = tab.url.toLowerCase();

  // Favicon
  const favicon = document.createElement('img');
  favicon.className = 'tab-favicon';
  favicon.src = tab.favIconUrl || 'icons/icon16.png';
  favicon.onerror = () => {
    favicon.src = 'icons/icon16.png';
  };

  // Tab info container
  const tabInfo = document.createElement('div');
  tabInfo.className = 'tab-info';

  // Tab title
  const tabTitle = document.createElement('div');
  tabTitle.className = 'tab-title';
  tabTitle.textContent = tab.title;

  // Tab URL
  const tabUrl = document.createElement('div');
  tabUrl.className = 'tab-url';
  tabUrl.textContent = tab.url;

  tabInfo.appendChild(tabTitle);
  tabInfo.appendChild(tabUrl);

  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.className = 'tab-close';
  closeBtn.textContent = '×';
  closeBtn.onclick = (e) => {
    e.stopPropagation();
    closeTab(tab.id);
  };

  // Click to switch to tab
  tabItem.onclick = () => {
    switchToTab(tab.id);
  };

  tabItem.appendChild(favicon);
  tabItem.appendChild(tabInfo);
  tabItem.appendChild(closeBtn);

  return tabItem;
}

// Switch to a specific tab
async function switchToTab(tabId) {
  await chrome.tabs.update(tabId, { active: true });
  const tab = await chrome.tabs.get(tabId);
  await chrome.windows.update(tab.windowId, { focused: true });
}

// Close a specific tab
async function closeTab(tabId) {
  await chrome.tabs.remove(tabId);
  refreshTabs();
}

// Close all tabs (except current)
async function closeAllTabs() {
  const tabs = await getAllTabs();
  const currentTab = await chrome.tabs.query({ active: true, currentWindow: true });
  
  const tabsToClose = tabs
    .filter(tab => tab.id !== currentTab[0].id)
    .map(tab => tab.id);
  
  if (tabsToClose.length > 0) {
    await chrome.tabs.remove(tabsToClose);
    refreshTabs();
  }
}

// Close duplicate tabs
async function closeDuplicates() {
  const tabs = await getAllTabs();
  const seenUrls = new Set();
  const duplicates = [];

  tabs.forEach(tab => {
    if (seenUrls.has(tab.url)) {
      duplicates.push(tab.id);
    } else {
      seenUrls.add(tab.url);
    }
  });

  if (duplicates.length > 0) {
    await chrome.tabs.remove(duplicates);
    refreshTabs();
  }
}

// Sort tabs alphabetically by title
async function sortTabs() {
  const tabs = await getAllTabs();
  
  // Sort tabs by title
  const sortedTabs = tabs.sort((a, b) => 
    a.title.localeCompare(b.title)
  );

  // Move tabs to new positions
  for (let i = 0; i < sortedTabs.length; i++) {
    await chrome.tabs.move(sortedTabs[i].id, { index: i });
  }

  refreshTabs();
}

// Search/filter tabs
function searchTabs(searchTerm) {
  const tabItems = document.querySelectorAll('.tab-item');
  const term = searchTerm.toLowerCase();

  tabItems.forEach(item => {
    const title = item.dataset.title;
    const url = item.dataset.url;

    if (title.includes(term) || url.includes(term)) {
      item.classList.remove('hidden');
    } else {
      item.classList.add('hidden');
    }
  });
}

// Refresh tab list
async function refreshTabs() {
  const tabs = await getAllTabs();
  displayTabs(tabs);
}

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  const tabs = await getAllTabs();
  displayTabs(tabs);

  // Event listeners
  document.getElementById('closeAllTabs').addEventListener('click', closeAllTabs);
  document.getElementById('closeDuplicates').addEventListener('click', closeDuplicates);
  document.getElementById('sortTabs').addEventListener('click', sortTabs);
  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchTabs(e.target.value);
  });

  // Listen for tab updates
  chrome.tabs.onCreated.addListener(refreshTabs);
  chrome.tabs.onRemoved.addListener(refreshTabs);
  chrome.tabs.onUpdated.addListener(refreshTabs);
});

// Get all tabs when popup opens
async function getAllTabs() {
  return await chrome.tabs.query({});
}

// Display tabs in the list grouped by tab groups
async function displayTabs(tabs) {
  const tabsList = document.getElementById('tabsList');
  const tabCount = document.getElementById('tabCount');
  
  tabsList.innerHTML = '';
  tabCount.textContent = tabs.length;

  // Get all tab groups
  const tabGroups = await chrome.tabGroups.query({});
  const groupMap = new Map(tabGroups.map(g => [g.id, g]));
  
  // Organize tabs by group
  const groupedTabs = new Map();
  const ungroupedTabs = [];
  
  tabs.forEach(tab => {
    if (tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      if (!groupedTabs.has(tab.groupId)) {
        groupedTabs.set(tab.groupId, []);
      }
      groupedTabs.get(tab.groupId).push(tab);
    } else {
      ungroupedTabs.push(tab);
    }
  });
  
  // Display grouped tabs first
  groupedTabs.forEach((groupTabs, groupId) => {
    const group = groupMap.get(groupId);
    const groupContainer = createTabGroupContainer(group, groupTabs);
    tabsList.appendChild(groupContainer);
  });
  
  // Display ungrouped tabs
  if (ungroupedTabs.length > 0) {
    const ungroupedContainer = createUngroupedContainer(ungroupedTabs);
    tabsList.appendChild(ungroupedContainer);
  }
}

// Create tab group container
function createTabGroupContainer(group, tabs) {
  const container = document.createElement('div');
  container.className = 'tab-group-container';
  
  // Group header
  const header = document.createElement('div');
  header.className = 'tab-group-header';
  header.style.borderLeftColor = getGroupColor(group.color);
  
  const info = document.createElement('div');
  info.className = 'tab-group-info';
  
  const title = document.createElement('div');
  title.className = 'tab-group-title';
  title.textContent = group.title || 'Unnamed Group';
  
  const count = document.createElement('span');
  count.className = 'tab-group-count';
  count.textContent = `${tabs.length} tabs`;
  
  info.appendChild(title);
  info.appendChild(count);
  
  const expand = document.createElement('div');
  expand.className = 'tab-group-expand';
  expand.textContent = '▼';
  
  header.appendChild(info);
  header.appendChild(expand);
  
  // Toggle group expansion
  header.onclick = () => {
    container.classList.toggle('collapsed');
  };
  
  container.appendChild(header);
  
  // Group tabs list
  const tabsContainer = document.createElement('div');
  tabsContainer.className = 'tab-group-tabs';
  
  tabs.forEach(tab => {
    const tabItem = createTabElement(tab);
    tabsContainer.appendChild(tabItem);
  });
  
  container.appendChild(tabsContainer);
  
  return container;
}

// Create ungrouped tabs container
function createUngroupedContainer(tabs) {
  const container = document.createElement('div');
  container.className = 'tab-group-container ungrouped';
  
  // Header for ungrouped tabs
  const header = document.createElement('div');
  header.className = 'tab-group-header';
  
  const info = document.createElement('div');
  info.className = 'tab-group-info';
  
  const title = document.createElement('div');
  title.className = 'tab-group-title';
  title.textContent = 'Ungrouped Tabs';
  
  const count = document.createElement('span');
  count.className = 'tab-group-count';
  count.textContent = `${tabs.length} tabs`;
  
  info.appendChild(title);
  info.appendChild(count);
  
  const expand = document.createElement('div');
  expand.className = 'tab-group-expand';
  expand.textContent = '▼';
  
  header.appendChild(info);
  header.appendChild(expand);
  
  // Toggle group expansion
  header.onclick = () => {
    container.classList.toggle('collapsed');
  };
  
  container.appendChild(header);
  
  // Tabs list
  const tabsContainer = document.createElement('div');
  tabsContainer.className = 'tab-group-tabs';
  
  tabs.forEach(tab => {
    const tabItem = createTabElement(tab);
    tabsContainer.appendChild(tabItem);
  });
  
  container.appendChild(tabsContainer);
  
  return container;
}

// Get color hex for tab group
function getGroupColor(colorName) {
  const colors = {
    grey: '#9AA0A6',
    blue: '#1A73E8',
    red: '#D93025',
    yellow: '#F9AB00',
    green: '#1E8E3E',
    pink: '#D01884',
    purple: '#9334E6',
    cyan: '#12B5CB',
    orange: '#FA903E'
  };
  return colors[colorName] || colors.grey;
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

// Extract domain parts from URL
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    
    // Remove 'www.' prefix
    const cleanHostname = hostname.replace(/^www\./, '');
    
    // Split into parts
    const parts = cleanHostname.split('.');
    
    // Get base domain (last 2 parts for .com, .org, etc.)
    const baseDomain = parts.length >= 2 ? parts.slice(-2).join('.') : cleanHostname;
    
    return {
      full: cleanHostname,
      base: baseDomain,
      subdomain: parts.length > 2 ? parts.slice(0, -2).join('.') : null
    };
  } catch (e) {
    return null;
  }
}

// Group tabs by domain structure
function groupTabsByDomain(tabs) {
  const domainMap = new Map();
  
  tabs.forEach(tab => {
    const domain = extractDomain(tab.url);
    if (!domain) return;
    
    // Group by base domain
    if (!domainMap.has(domain.base)) {
      domainMap.set(domain.base, {
        base: domain.base,
        subdomains: new Map(),
        allTabs: []
      });
    }
    
    const domainGroup = domainMap.get(domain.base);
    domainGroup.allTabs.push(tab);
    
    // Group by full domain (including subdomains)
    const fullDomain = domain.full;
    if (!domainGroup.subdomains.has(fullDomain)) {
      domainGroup.subdomains.set(fullDomain, []);
    }
    domainGroup.subdomains.get(fullDomain).push(tab);
  });
  
  return domainMap;
}

// Display domain selection modal
function showDomainModal(domainMap) {
  const modal = document.getElementById('domainModal');
  const domainList = document.getElementById('domainList');
  
  domainList.innerHTML = '';
  
  // Sort domains by tab count
  const sortedDomains = Array.from(domainMap.entries())
    .sort((a, b) => b[1].allTabs.length - a[1].allTabs.length);
  
  sortedDomains.forEach(([baseDomain, data]) => {
    const domainGroup = createDomainGroupElement(baseDomain, data);
    domainList.appendChild(domainGroup);
  });
  
  modal.classList.remove('hidden');
}

// Create domain group element
function createDomainGroupElement(baseDomain, data) {
  const groupDiv = document.createElement('div');
  groupDiv.className = 'domain-group';
  
  // Domain header
  const header = document.createElement('div');
  header.className = 'domain-header';
  
  const info = document.createElement('div');
  info.className = 'domain-info';
  
  const name = document.createElement('div');
  name.className = 'domain-name';
  name.textContent = baseDomain;
  
  const count = document.createElement('span');
  count.className = 'domain-count';
  count.textContent = `${data.allTabs.length} tabs`;
  
  info.appendChild(name);
  info.appendChild(count);
  
  // Actions container
  const actions = document.createElement('div');
  actions.className = 'domain-actions';
  
  // Group all button - inline with domain
  const groupAllBtn = document.createElement('button');
  groupAllBtn.className = 'group-all-action';
  groupAllBtn.textContent = 'Group All';
  groupAllBtn.onclick = (e) => {
    e.stopPropagation();
    groupTabsByPattern(data.allTabs, baseDomain);
    closeModal();
  };
  
  const expand = document.createElement('div');
  expand.className = 'domain-expand';
  expand.textContent = '▼';
  
  actions.appendChild(groupAllBtn);
  actions.appendChild(expand);
  
  header.appendChild(info);
  header.appendChild(actions);
  
  // Toggle subdomain list
  info.onclick = () => {
    groupDiv.classList.toggle('expanded');
  };
  
  expand.onclick = () => {
    groupDiv.classList.toggle('expanded');
  };
  
  groupDiv.appendChild(header);
  
  // Subdomain list
  if (data.subdomains.size > 1) {
    const subdomainList = document.createElement('div');
    subdomainList.className = 'subdomain-list';
    
    // Sort subdomains by tab count
    const sortedSubdomains = Array.from(data.subdomains.entries())
      .sort((a, b) => b[1].length - a[1].length);
    
    sortedSubdomains.forEach(([subdomain, tabs]) => {
      const subItem = document.createElement('div');
      subItem.className = 'subdomain-item';
      
      const subName = document.createElement('div');
      subName.className = 'subdomain-name';
      subName.textContent = subdomain;
      
      const subCount = document.createElement('span');
      subCount.className = 'subdomain-count';
      subCount.textContent = `${tabs.length} tabs`;
      
      subItem.appendChild(subName);
      subItem.appendChild(subCount);
      
      // Group by subdomain on click
      subItem.onclick = () => {
        groupTabsByPattern(tabs, subdomain);
        closeModal();
      };
      
      subdomainList.appendChild(subItem);
    });
    
    groupDiv.appendChild(subdomainList);
  }
  
  return groupDiv;
}

// Group tabs into Chrome tab groups
async function groupTabsByPattern(tabs, groupName) {
  try {
    const tabIds = tabs.map(tab => tab.id);
    
    // Create a new group
    const groupId = await chrome.tabs.group({ tabIds });
    
    // Set group title and color
    await chrome.tabGroups.update(groupId, {
      title: groupName,
      color: getRandomColor()
    });
    
    console.log(`Grouped ${tabs.length} tabs under: ${groupName}`);
    refreshTabs();
  } catch (error) {
    console.error('Error grouping tabs:', error);
  }
}

// Get random color for tab groups
function getRandomColor() {
  const colors = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Close modal
function closeModal() {
  document.getElementById('domainModal').classList.add('hidden');
}

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  const tabs = await getAllTabs();
  displayTabs(tabs);

  // Event listeners
  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchTabs(e.target.value);
  });
  
  // Group tabs button
  document.getElementById('groupTabsBtn').addEventListener('click', async () => {
    const tabs = await getAllTabs();
    const domainMap = groupTabsByDomain(tabs);
    showDomainModal(domainMap);
  });
  
  // Close modal button
  document.getElementById('modalClose').addEventListener('click', closeModal);
  
  // Close modal on outside click
  document.getElementById('domainModal').addEventListener('click', (e) => {
    if (e.target.id === 'domainModal') {
      closeModal();
    }
  });

  // Toggle all button
  const toggleAllBtn = document.getElementById('toggleAllBtn');
  let allCollapsed = false;

  toggleAllBtn.addEventListener('click', () => {
    const containers = document.querySelectorAll('.tab-group-container');
    
    if (allCollapsed) {
      // Expand all
      containers.forEach(container => {
        container.classList.remove('collapsed');
      });
      toggleAllBtn.classList.remove('collapsed');
      allCollapsed = false;
    } else {
      // Collapse all
      containers.forEach(container => {
        container.classList.add('collapsed');
      });
      toggleAllBtn.classList.add('collapsed');
      allCollapsed = true;
    }
  });

  // Listen for tab updates
  chrome.tabs.onCreated.addListener(refreshTabs);
  chrome.tabs.onRemoved.addListener(refreshTabs);
  chrome.tabs.onUpdated.addListener(refreshTabs);
});

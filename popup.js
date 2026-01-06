// Get all tabs when popup opens
async function getAllTabs() {
  return await chrome.tabs.query({});
}

// Display tabs in the list grouped by tab groups
async function displayTabs(tabs) {

  // Get all tab groups
  const tabGroups = await chrome.tabGroups.query({});
  const groupMap = new Map(tabGroups.map(g => [g.id, g]));
  
  const tabsList = document.getElementById('tabsList');
  const tabCount = document.getElementById('tabCount');
  
  tabsList.innerHTML = '';
  tabCount.textContent = tabs.length;
  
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
  container.className = 'tab-group-container collapsed';
  container.dataset.groupId = group.id;
  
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

  // Rename button
  const renameBtn = document.createElement('button');
  renameBtn.className = 'rename-group-btn';
  renameBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>';
  renameBtn.title = 'Rename group';
  renameBtn.onclick = (e) => {
    e.stopPropagation();
    showRenameGroupModal(group.id, group.title || 'Unnamed Group');
  };
  
  // Ungroup button
  const ungroupBtn = document.createElement('button');
  ungroupBtn.className = 'ungroup-btn';
  ungroupBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="22" y1="11" x2="16" y2="11"></line></svg>';
  ungroupBtn.title = 'Ungroup tabs';
  ungroupBtn.onclick = async (e) => {
    e.stopPropagation();
    await ungroupTabs(group.id);
  };

  const expand = document.createElement('div');
  expand.className = 'tab-group-expand';
  expand.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';
  
  header.appendChild(info);
  header.appendChild(renameBtn);
  header.appendChild(ungroupBtn);
  header.appendChild(expand);
  
  // Toggle group expansion
  info.onclick = () => {
    container.classList.toggle('collapsed');
  };
  
  expand.onclick = () => {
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
  container.className = 'tab-group-container ungrouped collapsed';
  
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
  expand.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';
  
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

  // Move to group button (always show for all tabs)
  const moveToGroupBtn = document.createElement('button');
  moveToGroupBtn.className = 'tab-add-to-group';
  moveToGroupBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
  moveToGroupBtn.title = tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE ? 'Move to another group' : 'Add to group';
  moveToGroupBtn.onclick = (e) => {
    e.stopPropagation();
    showAddToGroupModal(tab);
  };

  // Remove from group button (only show if tab is in a group)
  const removeFromGroupBtn = document.createElement('button');
  removeFromGroupBtn.className = 'tab-remove-from-group';
  removeFromGroupBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="22" y1="11" x2="16" y2="11"></line></svg>';
  removeFromGroupBtn.title = 'Remove from group';
  removeFromGroupBtn.onclick = async (e) => {
    e.stopPropagation();
    await removeTabFromGroup(tab.id);
  };

  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.className = 'tab-close';
  closeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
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
  
  // Always show move/add to group button
  tabItem.appendChild(moveToGroupBtn);
  
  // Show remove from group button only if tab is in a group
  if (tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
    tabItem.appendChild(removeFromGroupBtn);
  }
  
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
async function searchTabs(searchTerm) {
  const term = searchTerm.toLowerCase().trim();
  const tabsList = document.getElementById('tabsList');
  
  // If search is empty, restore normal grouped view
  if (term === '') {
    const tabs = await getAllTabs();
    displayTabs(tabs);
    return;
  }
  
  // Get all tabs and filter by search term
  const allTabs = await getAllTabs();
  const matchedTabs = allTabs.filter(tab => {
    const title = tab.title.toLowerCase();
    const url = tab.url.toLowerCase();
    return title.includes(term) || url.includes(term);
  });
  
  // Display matched tabs in a flat list
  displaySearchResults(matchedTabs, term);
}

// Display search results in a flat list
function displaySearchResults(tabs, searchTerm) {
  const tabsList = document.getElementById('tabsList');
  const tabCount = document.getElementById('tabCount');
  
  tabsList.innerHTML = '';
  
  if (tabs.length === 0) {
    const noResults = document.createElement('div');
    noResults.className = 'no-results';
    noResults.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: #666;">
        <div style="font-size: 48px; margin-bottom: 10px;">🔍</div>
        <div style="font-size: 16px; margin-bottom: 5px;">No tabs found</div>
        <div style="font-size: 14px; color: #999;">Try a different search term</div>
      </div>
    `;
    tabsList.appendChild(noResults);
    tabCount.textContent = '0';
    return;
  }
  
  // Update count
  tabCount.textContent = tabs.length;
  
  // Create search results header
  const resultsHeader = document.createElement('div');
  resultsHeader.className = 'search-results-header';
  resultsHeader.innerHTML = `
    <div class="search-results-title">Search Results</div>
    <div class="search-results-count">${tabs.length} tab${tabs.length !== 1 ? 's' : ''} found</div>
  `;
  tabsList.appendChild(resultsHeader);
  
  // Create flat list of matched tabs
  const resultsContainer = document.createElement('div');
  resultsContainer.className = 'search-results-container';
  
  tabs.forEach(tab => {
    const tabItem = createTabElement(tab, searchTerm);
    resultsContainer.appendChild(tabItem);
  });
  
  tabsList.appendChild(resultsContainer);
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
  
  // Store domain map in modal for later access
  modal.domainMap = domainMap;
  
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
  groupDiv.dataset.domain = baseDomain;
  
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
  
  // Group selected button - inline with domain
  const groupSelectedBtn = document.createElement('button');
  groupSelectedBtn.className = 'group-selected-action';
  groupSelectedBtn.textContent = 'Group Selected';
  groupSelectedBtn.onclick = (e) => {
    e.stopPropagation();
    groupSelectedTabs(baseDomain);
  };
  
  const expand = document.createElement('div');
  expand.className = 'domain-expand';
  expand.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';
  
  actions.appendChild(groupSelectedBtn);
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
  
  // Subdomain/Tab list
  const tabList = document.createElement('div');
  tabList.className = 'domain-tab-list';
  
  // Create individual tab items with checkboxes
  data.allTabs.forEach(tab => {
    const tabItem = document.createElement('div');
    tabItem.className = 'domain-tab-item';
    tabItem.dataset.tabId = tab.id;
    
    const tabCheckbox = document.createElement('input');
    tabCheckbox.type = 'checkbox';
    tabCheckbox.className = 'tab-checkbox';
    tabCheckbox.checked = true; // Selected by default
    tabCheckbox.dataset.domain = baseDomain;
    tabCheckbox.onclick = (e) => {
      e.stopPropagation();
    };
    
    const favicon = document.createElement('img');
    favicon.className = 'domain-tab-favicon';
    favicon.src = tab.favIconUrl || 'icons/icon16.png';
    favicon.onerror = () => {
      favicon.src = 'icons/icon16.png';
    };
    
    const tabInfo = document.createElement('div');
    tabInfo.className = 'domain-tab-info';
    
    const tabTitle = document.createElement('div');
    tabTitle.className = 'domain-tab-title';
    tabTitle.textContent = tab.title;
    
    const tabUrl = document.createElement('div');
    tabUrl.className = 'domain-tab-url';
    try {
      const url = new URL(tab.url);
      tabUrl.textContent = url.hostname + url.pathname;
    } catch (e) {
      tabUrl.textContent = tab.url;
    }
    
    tabInfo.appendChild(tabTitle);
    tabInfo.appendChild(tabUrl);
    
    tabItem.appendChild(tabCheckbox);
    tabItem.appendChild(favicon);
    tabItem.appendChild(tabInfo);
    
    // Click tab item to toggle checkbox
    tabItem.onclick = () => {
      tabCheckbox.checked = !tabCheckbox.checked;
    };
    
    tabList.appendChild(tabItem);
  });
  
  groupDiv.appendChild(tabList);
  
  return groupDiv;
}

// Group only selected tabs for a domain
async function groupSelectedTabs(domain) {
  const groupDiv = document.querySelector(`.domain-group[data-domain="${domain}"]`);
  if (!groupDiv) return;
  
  const selectedTabIds = [];
  const tabItems = groupDiv.querySelectorAll('.domain-tab-item');
  
  tabItems.forEach(item => {
    const checkbox = item.querySelector('.tab-checkbox');
    if (checkbox && checkbox.checked) {
      const tabId = parseInt(item.dataset.tabId);
      if (tabId) {
        selectedTabIds.push(tabId);
      }
    }
  });
  
  if (selectedTabIds.length > 0) {
    // Get the actual tab objects
    const modal = document.getElementById('domainModal');
    const domainMap = modal.domainMap;
    
    if (domainMap && domainMap.has(domain)) {
      const data = domainMap.get(domain);
      const selectedTabs = data.allTabs.filter(tab => selectedTabIds.includes(tab.id));
      
      if (selectedTabs.length > 0) {
        const success = await groupTabsByPattern(selectedTabs, domain);
        if (success) {
          closeModal();
        }
        // Don't close modal if there was an error (user will see error toast)
      }
    }
  } else {
    // Show a message if no tabs are selected
    showErrorMessage('Please select at least one tab to group.');
  }
}

// Group tabs into Chrome tab groups
async function groupTabsByPattern(tabs, groupName) {
  const validation = validateGroupName(groupName);
  
  if (!validation.isValid) {
    showErrorMessage(validation.error);
    return false;
  }
  
  try {
    const tabIds = tabs.map(tab => tab.id);
    
    // Create a new group
    const groupId = await chrome.tabs.group({ tabIds });
    
    // Set group title and color
    await chrome.tabGroups.update(groupId, {
      title: groupName.trim(),
      color: getRandomColor()
    });
    
    console.log(`Grouped ${tabs.length} tabs under: ${groupName}`);
    refreshTabs();
    return true;
  } catch (error) {
    console.error('Error grouping tabs:', error);
    showErrorMessage('Failed to group tabs. Please try again.');
    return false;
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

// Show add to group modal
async function showAddToGroupModal(tab) {
  const modal = document.getElementById('addToGroupModal');
  const groupList = document.getElementById('groupSelectionList');
  
  // Store tab ID in modal for later use
  modal.dataset.tabId = tab.id;
  
  groupList.innerHTML = '';
  
  // Get all tab groups
  const tabGroups = await chrome.tabGroups.query({});
  
  if (tabGroups.length === 0) {
    groupList.innerHTML = '<div style="padding: 12px; text-align: center; color: #86868b;">No groups available. Create a new group below.</div>';
  } else {
    // Get tab counts for each group
    const allTabs = await getAllTabs();
    const groupTabCounts = new Map();
    
    allTabs.forEach(t => {
      if (t.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
        groupTabCounts.set(t.groupId, (groupTabCounts.get(t.groupId) || 0) + 1);
      }
    });
    
    tabGroups.forEach(group => {
      const groupItem = document.createElement('div');
      groupItem.className = 'group-selection-item';
      
      const colorIndicator = document.createElement('div');
      colorIndicator.className = 'group-color-indicator';
      colorIndicator.style.backgroundColor = getGroupColor(group.color);
      
      const info = document.createElement('div');
      info.className = 'group-selection-info';
      
      const name = document.createElement('div');
      name.className = 'group-selection-name';
      name.textContent = group.title || 'Unnamed Group';
      
      const count = document.createElement('div');
      count.className = 'group-selection-count';
      count.textContent = `${groupTabCounts.get(group.id) || 0} tabs`;
      
      info.appendChild(name);
      info.appendChild(count);
      
      groupItem.appendChild(colorIndicator);
      groupItem.appendChild(info);
      
      groupItem.onclick = async () => {
        await addTabToGroup(tab.id, group.id);
        closeAddToGroupModal();
      };
      
      groupList.appendChild(groupItem);
    });
  }
  
  modal.classList.remove('hidden');
}

// Close add to group modal
function closeAddToGroupModal() {
  document.getElementById('addToGroupModal').classList.add('hidden');
  document.getElementById('newGroupName').value = '';
}

// Add tab to existing group
async function addTabToGroup(tabId, groupId) {
  try {
    await chrome.tabs.group({ tabIds: [tabId], groupId: groupId });
    console.log(`Added tab ${tabId} to group ${groupId}`);
    refreshTabs();
  } catch (error) {
    console.error('Error adding tab to group:', error);
  }
}

// Create new group and add tab
async function createNewGroupWithTab(tabId, groupName) {
  const validation = validateGroupName(groupName);
  
  if (!validation.isValid) {
    showErrorMessage(validation.error);
    return false;
  }
  
  try {
    const groupId = await chrome.tabs.group({ tabIds: [tabId] });
    await chrome.tabGroups.update(groupId, {
      title: groupName.trim(),
      color: getRandomColor()
    });
    console.log(`Created new group "${groupName}" with tab ${tabId}`);
    return true;
  } catch (error) {
    console.error('Error creating new group:', error);
    showErrorMessage('Failed to create new group. Please try again.');
    return false;
  }
}

// Show rename group modal
function showRenameGroupModal(groupId, currentName) {
  const modal = document.getElementById('renameGroupModal');
  const input = document.getElementById('renameGroupInput');
  
  input.value = currentName;
  input.dataset.groupId = groupId;
  modal.classList.remove('hidden');
  
  // Focus and select text
  setTimeout(() => {
    input.focus();
    input.select();
  }, 100);
}

// Validate group name for reserved names
function validateGroupName(name) {
  const trimmedName = name.trim().toLowerCase();
  const reservedNames = ['ungrouped tabs', 'ungrouped'];
  
  if (reservedNames.includes(trimmedName)) {
    return {
      isValid: false,
      error: 'This name is reserved for the extension. Please choose a different name.'
    };
  }
  
  if (trimmedName === '') {
    return {
      isValid: false,
      error: 'Group name cannot be empty.'
    };
  }
  
  return { isValid: true };
}

// Close rename group modal
function closeRenameGroupModal() {
  document.getElementById('renameGroupModal').classList.add('hidden');
  document.getElementById('renameGroupInput').value = '';
  delete document.getElementById('renameGroupInput').dataset.groupId;
}

// Rename group
async function renameGroup(groupId, newName) {
  const validation = validateGroupName(newName);
  
  if (!validation.isValid) {
    // Show error message to user
    showErrorMessage(validation.error);
    return false;
  }
  
  try {
    await chrome.tabGroups.update(groupId, {
      title: newName.trim()
    });
    console.log(`Renamed group ${groupId} to "${newName}"`);
    refreshTabs();
    return true;
  } catch (error) {
    console.error('Error renaming group:', error);
    showErrorMessage('Failed to rename group. Please try again.');
    return false;
  }
}

// Show error message to user
function showErrorMessage(message) {
  // Create error toast notification
  const errorToast = document.createElement('div');
  errorToast.className = 'error-toast';
  errorToast.textContent = message;
  errorToast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #f44336;
    color: white;
    padding: 12px 16px;
    border-radius: 4px;
    font-size: 14px;
    z-index: 10000;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    max-width: 300px;
    word-wrap: break-word;
  `;
  
  document.body.appendChild(errorToast);
  
  // Auto-remove after 4 seconds (longer for reserved name message)
  setTimeout(() => {
    if (errorToast.parentNode) {
      errorToast.style.opacity = '0';
      errorToast.style.transform = 'translateX(100%)';
      errorToast.style.transition = 'all 0.3s ease';
      setTimeout(() => {
        if (errorToast.parentNode) {
          errorToast.parentNode.removeChild(errorToast);
        }
      }, 300);
    }
  }, 4000);
}



// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  const tabs = await getAllTabs();
  displayTabs(tabs);

  // Event listeners
  document.getElementById('searchInput').addEventListener('input', async (e) => {
    await searchTabs(e.target.value);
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

  // Add to group modal events
  document.getElementById('addToGroupModalClose').addEventListener('click', closeAddToGroupModal);
  
  document.getElementById('addToGroupModal').addEventListener('click', (e) => {
    if (e.target.id === 'addToGroupModal') {
      closeAddToGroupModal();
    }
  });
  
  document.getElementById('createNewGroupBtn').addEventListener('click', async () => {
    const input = document.getElementById('newGroupName');
    const groupName = input.value.trim();
    
    if (groupName) {
      // Get the currently selected tab from the modal context
      const modal = document.getElementById('addToGroupModal');
      const tabId = parseInt(modal.dataset.tabId);
      
      if (tabId) {
        const success = await createNewGroupWithTab(tabId, groupName);
        if (success) {
          closeAddToGroupModal();
          refreshTabs();
        }
        // Don't close modal if there was an error, so user can correct the name
      }
    }
  });
  
  // Enter key to create new group
  document.getElementById('newGroupName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('createNewGroupBtn').click();
    }
  });

  // Rename group modal events
  document.getElementById('renameGroupModalClose').addEventListener('click', closeRenameGroupModal);
  
  document.getElementById('renameGroupModal').addEventListener('click', (e) => {
    if (e.target.id === 'renameGroupModal') {
      closeRenameGroupModal();
    }
  });
  
  document.getElementById('cancelRenameBtn').addEventListener('click', closeRenameGroupModal);
  
  document.getElementById('confirmRenameBtn').addEventListener('click', async () => {
    const input = document.getElementById('renameGroupInput');
    const newName = input.value.trim();
    const groupId = parseInt(input.dataset.groupId);
    
    if (newName && groupId) {
      const success = await renameGroup(groupId, newName);
      if (success) {
        closeRenameGroupModal();
      }
      // Don't close modal if there was an error, so user can correct the name
    }
  });
  
  // Enter key to rename group
  document.getElementById('renameGroupInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('confirmRenameBtn').click();
    }
  });

  // Toggle all button
  const toggleAllBtn = document.getElementById('toggleAllBtn');
  let allCollapsed = true;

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

  // Listen for tab updates - refresh only when tabs are created or removed
  chrome.tabs.onCreated.addListener(refreshTabs);
  chrome.tabs.onRemoved.addListener(refreshTabs);
  // Don't refresh on every tab update to prevent duplication issues
  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    // Only refresh if the URL or title changed significantly
    if (changeInfo.url || changeInfo.status === 'complete') {
      refreshTabs();
    }
  });
  
  // Listen for tab group changes
  chrome.tabGroups.onCreated.addListener(refreshTabs);
  chrome.tabGroups.onRemoved.addListener(refreshTabs);
  chrome.tabGroups.onUpdated.addListener(refreshTabs);
  
  // Listen for tab moves (important for drag & drop and moving tabs between groups)
  chrome.tabs.onMoved.addListener(refreshTabs);
  chrome.tabs.onAttached.addListener(refreshTabs);
  chrome.tabs.onDetached.addListener(refreshTabs);
  
  
});

// Ungroup tabs (remove from group but keep tabs open)
async function ungroupTabs(groupId) {
  try {
    // Get all tabs in the group
    const tabs = await chrome.tabs.query({ groupId: groupId });
    const tabIds = tabs.map(tab => tab.id);
    
    // Ungroup the tabs
    await chrome.tabs.ungroup(tabIds);
    console.log(`Ungrouped ${tabIds.length} tabs from group ${groupId}`);
    refreshTabs();
  } catch (error) {
    console.error('Error ungrouping tabs:', error);
  }
}



// Remove a single tab from its group
async function removeTabFromGroup(tabId) {
  try {
    await chrome.tabs.ungroup(tabId);
    console.log(`Removed tab ${tabId} from its group`);
    refreshTabs();
  } catch (error) {
    console.error('Error removing tab from group:', error);
  }
}

# Tab Manager Chrome Extension

A simple and clean Chrome extension to help you manage your browser tabs efficiently.

## Features

- **View All Tabs**: See all open tabs in a clean, organized list
- **Search Tabs**: Quickly find tabs by title or URL
- **Close Individual Tabs**: Click the × button on any tab to close it
- **Close All Tabs**: Close all tabs except the current one
- **Close Duplicates**: Automatically find and close duplicate tabs
- **Sort Tabs**: Sort all tabs alphabetically by title
- **Switch Tabs**: Click any tab to switch to it instantly
- **Tab Count Badge**: Shows total tab count on the extension icon

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right corner)
3. Click "Load unpacked"
4. Select the TabManagerExtension folder
5. The extension icon will appear in your browser toolbar

## Project Structure

```
TabManagerExtension/
├── manifest.json       # Extension configuration
├── popup.html          # Main popup UI
├── popup.css           # Styling
├── popup.js            # Main functionality
├── background.js       # Background service worker
├── icons/              # Extension icons
└── README.md           # This file
```

## How It Works

### manifest.json
- Defines extension metadata and permissions
- Uses Manifest V3 (latest standard)
- Requests "tabs" and "storage" permissions

### popup.html
- Main user interface
- Shows tab list and action buttons
- Opens when you click the extension icon

### popup.js
- Core tab management logic
- Functions for closing, sorting, and searching tabs
- Real-time updates when tabs change

### background.js
- Runs in the background
- Updates tab count badge
- Handles extension lifecycle events

## Key Functions Explained

### `getAllTabs()`
Gets all open tabs across all windows using Chrome's tabs API.

### `displayTabs(tabs)`
Takes an array of tabs and renders them in the popup UI.

### `closeTab(tabId)`
Closes a specific tab by its ID.

### `closeDuplicates()`
Finds tabs with the same URL and closes duplicates, keeping only the first one.

### `sortTabs()`
Sorts all tabs alphabetically by title using `localeCompare()`.

### `searchTabs(searchTerm)`
Filters visible tabs based on search input matching title or URL.

## Adding New Features

The code is designed to be simple and extensible. Here are some ideas:

1. **Group Tabs by Domain**: Group tabs from the same website
2. **Save Tab Sessions**: Save and restore groups of tabs
3. **Pin/Unpin Tabs**: Add ability to pin important tabs
4. **Dark Mode**: Add theme toggle
5. **Tab Suspend**: Suspend inactive tabs to save memory
6. **Export Tab List**: Export URLs to a file
7. **Keyboard Shortcuts**: Add hotkeys for actions

### Example: Adding a "Close Inactive Tabs" Feature

In `popup.html`, add a button:
```html
<button id="closeInactive" class="btn btn-warning">Close Inactive</button>
```

In `popup.js`, add the function:
```javascript
async function closeInactiveTabs() {
  const tabs = await getAllTabs();
  const inactiveTabs = tabs.filter(tab => !tab.active);
  const tabIds = inactiveTabs.map(tab => tab.id);
  
  if (tabIds.length > 0) {
    await chrome.tabs.remove(tabIds);
    refreshTabs();
  }
}
```

Add event listener:
```javascript
document.getElementById('closeInactive').addEventListener('click', closeInactiveTabs);
```

## Chrome APIs Used

- **chrome.tabs.query()**: Get tabs
- **chrome.tabs.update()**: Switch to a tab
- **chrome.tabs.remove()**: Close tabs
- **chrome.tabs.move()**: Reorder tabs
- **chrome.tabs.onCreated**: Listen for new tabs
- **chrome.tabs.onRemoved**: Listen for closed tabs
- **chrome.tabs.onUpdated**: Listen for tab changes
- **chrome.action.setBadgeText()**: Update icon badge

## Tips for Development

1. After making changes, click the refresh icon on `chrome://extensions/`
2. Use Chrome DevTools to debug: Right-click popup → Inspect
3. Console logs in `popup.js` appear in popup DevTools
4. Console logs in `background.js` appear in service worker inspector
5. Test with many tabs to ensure performance

## Permissions Explained

- **tabs**: Access to tab information (title, URL, favicon)
- **storage**: Save user preferences (for future features)

## Browser Compatibility

This extension uses Manifest V3 and is compatible with:
- Chrome 88+
- Edge 88+
- Brave (Chromium-based)
- Opera (Chromium-based)

## License

Free to use and modify for personal or commercial projects.

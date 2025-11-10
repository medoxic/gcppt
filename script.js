// Browser State
let tabs = [];
let activeTabId = 1;
let tabIdCounter = 1;
let bookmarks = [];

// Initialize browser
document.addEventListener('DOMContentLoaded', () => {
    initializeBrowser();
    loadBookmarks();
    setupEventListeners();
});

// Initialize browser with first tab
function initializeBrowser() {
    tabs.push({
        id: 1,
        title: 'New Tab',
        url: '',
        history: [],
        historyIndex: -1,
        isNewTab: true
    });
}

// Setup all event listeners
function setupEventListeners() {
    // Navigation buttons
    document.getElementById('backBtn').addEventListener('click', goBack);
    document.getElementById('forwardBtn').addEventListener('click', goForward);
    document.getElementById('refreshBtn').addEventListener('click', refresh);
    document.getElementById('homeBtn').addEventListener('click', goHome);

    // URL input
    const urlInput = document.getElementById('urlInput');
    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            navigateToUrl(urlInput.value);
        }
    });

    // Main search
    const mainSearch = document.getElementById('mainSearch');
    if (mainSearch) {
        mainSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                navigateToUrl(mainSearch.value);
            }
        });
    }

    // New tab button
    document.getElementById('newTabBtn').addEventListener('click', createNewTab);

    // Bookmark button
    document.getElementById('bookmarkBtn').addEventListener('click', toggleBookmark);

    // Bookmarks panel
    document.getElementById('bookmarksBtn').addEventListener('click', toggleBookmarksPanel);
    document.getElementById('closeBookmarks').addEventListener('click', closeBookmarksPanel);

    // Quick links
    document.querySelectorAll('.quick-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const url = link.getAttribute('data-url');
            navigateToUrl(url);
        });
    });

    // Window controls (just for show)
    document.querySelector('.minimize').addEventListener('click', () => {
        alert('Minimize functionality would minimize the window in a real browser');
    });
    document.querySelector('.maximize').addEventListener('click', () => {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            document.documentElement.requestFullscreen();
        }
    });
    document.querySelector('.close').addEventListener('click', () => {
        if (confirm('Are you sure you want to close Ahmed Browser?')) {
            window.close();
        }
    });
}

// Navigate to URL
function navigateToUrl(input) {
    if (!input.trim()) return;

    let url = input.trim();
    
    // Check if it's a search query or URL
    if (!url.includes('.') && !url.startsWith('http')) {
        // It's a search query
        url = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
    } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
        // Add https:// if not present
        url = 'https://' + url;
    }

    const activeTab = tabs.find(tab => tab.id === activeTabId);
    if (!activeTab) return;

    // Update tab
    activeTab.url = url;
    activeTab.isNewTab = false;
    
    // Add to history
    if (activeTab.historyIndex < activeTab.history.length - 1) {
        activeTab.history = activeTab.history.slice(0, activeTab.historyIndex + 1);
    }
    activeTab.history.push(url);
    activeTab.historyIndex = activeTab.history.length - 1;

    // Update UI
    loadWebPage(url);
    updateNavigationButtons();
    updateUrlBar(url);
    updateTabTitle(url);
}

// Load web page
function loadWebPage(url) {
    const contentArea = document.getElementById('contentArea');
    const activeContent = contentArea.querySelector(`[data-content-id="${activeTabId}"]`);
    
    if (activeContent && activeContent.classList.contains('new-tab-page')) {
        // Replace new tab page with web page
        activeContent.remove();
    }

    // Check if web page container exists
    let webPage = contentArea.querySelector(`[data-content-id="${activeTabId}"]`);
    
    if (!webPage) {
        // Create new web page container
        webPage = document.createElement('div');
        webPage.className = 'web-page active';
        webPage.setAttribute('data-content-id', activeTabId);
        
        // Create loading indicator
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'loading-indicator';
        loadingDiv.innerHTML = `
            <div class="spinner"></div>
            <p>Loading...</p>
        `;
        webPage.appendChild(loadingDiv);
        
        // Create iframe
        const iframe = document.createElement('iframe');
        iframe.src = url;
        iframe.style.display = 'none';
        
        iframe.addEventListener('load', () => {
            loadingDiv.style.display = 'none';
            iframe.style.display = 'block';
            
            // Try to get page title (will fail for cross-origin)
            try {
                const title = iframe.contentDocument.title;
                if (title) {
                    updateTabTitle(title);
                }
            } catch (e) {
                // Cross-origin, can't access title
                updateTabTitle(getDomainFromUrl(url));
            }
        });

        iframe.addEventListener('error', () => {
            loadingDiv.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <h2 style="color: #f44336; margin-bottom: 16px;">⚠️ Unable to load page</h2>
                    <p style="color: #666;">This page cannot be displayed in an iframe due to security restrictions.</p>
                    <p style="color: #666; margin-top: 8px;">Try opening it in a new window:</p>
                    <a href="${url}" target="_blank" style="color: #667eea; text-decoration: none; font-weight: 600; margin-top: 16px; display: inline-block;">
                        Open in new window →
                    </a>
                </div>
            `;
        });
        
        webPage.appendChild(iframe);
        contentArea.appendChild(webPage);
    } else {
        // Update existing iframe
        const iframe = webPage.querySelector('iframe');
        if (iframe) {
            iframe.src = url;
        }
    }
}

// Update tab title
function updateTabTitle(title) {
    const activeTab = tabs.find(tab => tab.id === activeTabId);
    if (!activeTab) return;

    // Extract domain or use title
    let displayTitle = title;
    if (title.startsWith('http')) {
        displayTitle = getDomainFromUrl(title);
    }
    
    activeTab.title = displayTitle;
    
    // Update tab UI
    const tabElement = document.querySelector(`[data-tab-id="${activeTabId}"]`);
    if (tabElement) {
        const tabTitle = tabElement.querySelector('.tab-title');
        tabTitle.textContent = displayTitle;
    }
}

// Get domain from URL
function getDomainFromUrl(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.hostname.replace('www.', '');
    } catch (e) {
        return url;
    }
}

// Update URL bar
function updateUrlBar(url) {
    const urlInput = document.getElementById('urlInput');
    urlInput.value = url;
    
    // Update secure icon
    const secureIcon = document.getElementById('secureIcon');
    if (url.startsWith('https://')) {
        secureIcon.textContent = '🔒';
        secureIcon.title = 'Secure connection';
    } else if (url.startsWith('http://')) {
        secureIcon.textContent = '⚠️';
        secureIcon.title = 'Not secure';
    } else {
        secureIcon.textContent = '🔍';
        secureIcon.title = 'Search';
    }
    
    // Update bookmark button
    updateBookmarkButton();
}

// Update navigation buttons
function updateNavigationButtons() {
    const activeTab = tabs.find(tab => tab.id === activeTabId);
    if (!activeTab) return;

    const backBtn = document.getElementById('backBtn');
    const forwardBtn = document.getElementById('forwardBtn');

    backBtn.disabled = activeTab.historyIndex <= 0;
    forwardBtn.disabled = activeTab.historyIndex >= activeTab.history.length - 1;
}

// Navigation functions
function goBack() {
    const activeTab = tabs.find(tab => tab.id === activeTabId);
    if (!activeTab || activeTab.historyIndex <= 0) return;

    activeTab.historyIndex--;
    const url = activeTab.history[activeTab.historyIndex];
    activeTab.url = url;
    
    loadWebPage(url);
    updateUrlBar(url);
    updateNavigationButtons();
}

function goForward() {
    const activeTab = tabs.find(tab => tab.id === activeTabId);
    if (!activeTab || activeTab.historyIndex >= activeTab.history.length - 1) return;

    activeTab.historyIndex++;
    const url = activeTab.history[activeTab.historyIndex];
    activeTab.url = url;
    
    loadWebPage(url);
    updateUrlBar(url);
    updateNavigationButtons();
}

function refresh() {
    const activeTab = tabs.find(tab => tab.id === activeTabId);
    if (!activeTab || !activeTab.url) return;

    loadWebPage(activeTab.url);
}

function goHome() {
    const activeTab = tabs.find(tab => tab.id === activeTabId);
    if (!activeTab) return;

    // Show new tab page
    const contentArea = document.getElementById('contentArea');
    const webPage = contentArea.querySelector(`[data-content-id="${activeTabId}"]`);
    
    if (webPage && !webPage.classList.contains('new-tab-page')) {
        webPage.remove();
    }

    // Create new tab page
    const newTabPage = document.createElement('div');
    newTabPage.className = 'new-tab-page active';
    newTabPage.setAttribute('data-content-id', activeTabId);
    newTabPage.innerHTML = `
        <div class="new-tab-content">
            <h1 class="welcome-title">Welcome to Ahmed Browser</h1>
            <p class="welcome-subtitle">Your gateway to the web</p>
            
            <div class="search-container">
                <input 
                    type="text" 
                    class="main-search" 
                    placeholder="Search the web or enter a URL"
                    id="mainSearch${activeTabId}"
                >
            </div>

            <div class="quick-links">
                <h3>Quick Links</h3>
                <div class="links-grid">
                    <a href="#" class="quick-link" data-url="https://www.google.com">
                        <div class="link-icon">G</div>
                        <span>Google</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.youtube.com">
                        <div class="link-icon">Y</div>
                        <span>YouTube</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.github.com">
                        <div class="link-icon">GH</div>
                        <span>GitHub</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.wikipedia.org">
                        <div class="link-icon">W</div>
                        <span>Wikipedia</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.reddit.com">
                        <div class="link-icon">R</div>
                        <span>Reddit</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.twitter.com">
                        <div class="link-icon">X</div>
                        <span>Twitter</span>
                    </a>
                </div>
            </div>
        </div>
    `;
    
    contentArea.appendChild(newTabPage);

    // Setup event listeners for new search and links
    const mainSearch = document.getElementById(`mainSearch${activeTabId}`);
    if (mainSearch) {
        mainSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                navigateToUrl(mainSearch.value);
            }
        });
    }

    newTabPage.querySelectorAll('.quick-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const url = link.getAttribute('data-url');
            navigateToUrl(url);
        });
    });

    // Update tab state
    activeTab.url = '';
    activeTab.isNewTab = true;
    activeTab.title = 'New Tab';
    
    updateUrlBar('');
    updateTabTitle('New Tab');
    updateNavigationButtons();
}

// Tab management
function createNewTab() {
    tabIdCounter++;
    const newTabId = tabIdCounter;

    // Create tab data
    tabs.push({
        id: newTabId,
        title: 'New Tab',
        url: '',
        history: [],
        historyIndex: -1,
        isNewTab: true
    });

    // Create tab element
    const tabsContainer = document.getElementById('tabsContainer');
    const tabElement = document.createElement('div');
    tabElement.className = 'tab';
    tabElement.setAttribute('data-tab-id', newTabId);
    tabElement.innerHTML = `
        <span class="tab-icon">🌐</span>
        <span class="tab-title">New Tab</span>
        <button class="tab-close" title="Close tab">×</button>
    `;

    // Tab click event
    tabElement.addEventListener('click', (e) => {
        if (!e.target.classList.contains('tab-close')) {
            switchTab(newTabId);
        }
    });

    // Tab close event
    tabElement.querySelector('.tab-close').addEventListener('click', (e) => {
        e.stopPropagation();
        closeTab(newTabId);
    });

    tabsContainer.appendChild(tabElement);

    // Create content
    const contentArea = document.getElementById('contentArea');
    const newTabPage = document.createElement('div');
    newTabPage.className = 'new-tab-page';
    newTabPage.setAttribute('data-content-id', newTabId);
    newTabPage.innerHTML = `
        <div class="new-tab-content">
            <h1 class="welcome-title">Welcome to Ahmed Browser</h1>
            <p class="welcome-subtitle">Your gateway to the web</p>
            
            <div class="search-container">
                <input 
                    type="text" 
                    class="main-search" 
                    placeholder="Search the web or enter a URL"
                    id="mainSearch${newTabId}"
                >
            </div>

            <div class="quick-links">
                <h3>Quick Links</h3>
                <div class="links-grid">
                    <a href="#" class="quick-link" data-url="https://www.google.com">
                        <div class="link-icon">G</div>
                        <span>Google</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.youtube.com">
                        <div class="link-icon">Y</div>
                        <span>YouTube</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.github.com">
                        <div class="link-icon">GH</div>
                        <span>GitHub</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.wikipedia.org">
                        <div class="link-icon">W</div>
                        <span>Wikipedia</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.reddit.com">
                        <div class="link-icon">R</div>
                        <span>Reddit</span>
                    </a>
                    <a href="#" class="quick-link" data-url="https://www.twitter.com">
                        <div class="link-icon">X</div>
                        <span>Twitter</span>
                    </a>
                </div>
            </div>
        </div>
    `;
    
    contentArea.appendChild(newTabPage);

    // Setup event listeners
    const mainSearch = document.getElementById(`mainSearch${newTabId}`);
    if (mainSearch) {
        mainSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                navigateToUrl(mainSearch.value);
            }
        });
    }

    newTabPage.querySelectorAll('.quick-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const url = link.getAttribute('data-url');
            navigateToUrl(url);
        });
    });

    // Switch to new tab
    switchTab(newTabId);
}

function switchTab(tabId) {
    // Update active tab
    activeTabId = tabId;

    // Update tab UI
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab-id="${tabId}"]`).classList.add('active');

    // Update content UI
    document.querySelectorAll('.new-tab-page, .web-page').forEach(content => {
        content.classList.remove('active');
    });
    const activeContent = document.querySelector(`[data-content-id="${tabId}"]`);
    if (activeContent) {
        activeContent.classList.add('active');
    }

    // Update browser state
    const activeTab = tabs.find(tab => tab.id === tabId);
    if (activeTab) {
        updateUrlBar(activeTab.url);
        updateNavigationButtons();
    }
}

function closeTab(tabId) {
    // Don't close if it's the last tab
    if (tabs.length === 1) {
        return;
    }

    // Remove tab data
    const tabIndex = tabs.findIndex(tab => tab.id === tabId);
    tabs.splice(tabIndex, 1);

    // Remove tab element
    const tabElement = document.querySelector(`[data-tab-id="${tabId}"]`);
    tabElement.remove();

    // Remove content
    const contentElement = document.querySelector(`[data-content-id="${tabId}"]`);
    if (contentElement) {
        contentElement.remove();
    }

    // Switch to another tab if this was active
    if (activeTabId === tabId) {
        const newActiveTab = tabs[Math.max(0, tabIndex - 1)];
        switchTab(newActiveTab.id);
    }
}

// Bookmarks
function toggleBookmark() {
    const activeTab = tabs.find(tab => tab.id === activeTabId);
    if (!activeTab || !activeTab.url) return;

    const existingIndex = bookmarks.findIndex(b => b.url === activeTab.url);
    
    if (existingIndex >= 0) {
        // Remove bookmark
        bookmarks.splice(existingIndex, 1);
    } else {
        // Add bookmark
        bookmarks.push({
            title: activeTab.title,
            url: activeTab.url,
            timestamp: Date.now()
        });
    }

    saveBookmarks();
    updateBookmarkButton();
    renderBookmarks();
}

function updateBookmarkButton() {
    const activeTab = tabs.find(tab => tab.id === activeTabId);
    const bookmarkBtn = document.getElementById('bookmarkBtn');
    
    if (activeTab && activeTab.url) {
        const isBookmarked = bookmarks.some(b => b.url === activeTab.url);
        if (isBookmarked) {
            bookmarkBtn.classList.add('bookmarked');
        } else {
            bookmarkBtn.classList.remove('bookmarked');
        }
    } else {
        bookmarkBtn.classList.remove('bookmarked');
    }
}

function toggleBookmarksPanel() {
    const panel = document.getElementById('bookmarksPanel');
    panel.classList.toggle('active');
}

function closeBookmarksPanel() {
    const panel = document.getElementById('bookmarksPanel');
    panel.classList.remove('active');
}

function renderBookmarks() {
    const bookmarksList = document.getElementById('bookmarksList');
    
    if (bookmarks.length === 0) {
        bookmarksList.innerHTML = '<p class="empty-message">No bookmarks yet. Click the bookmark icon to save pages.</p>';
        return;
    }

    bookmarksList.innerHTML = bookmarks.map((bookmark, index) => `
        <div class="bookmark-item" data-url="${bookmark.url}">
            <span class="bookmark-icon">🔖</span>
            <div class="bookmark-info">
                <div class="bookmark-title">${bookmark.title}</div>
                <div class="bookmark-url">${bookmark.url}</div>
            </div>
            <button class="delete-bookmark" data-index="${index}" title="Delete bookmark">×</button>
        </div>
    `).join('');

    // Add event listeners
    bookmarksList.querySelectorAll('.bookmark-item').forEach(item => {
        item.addEventListener('click', (e) => {
            if (!e.target.classList.contains('delete-bookmark')) {
                const url = item.getAttribute('data-url');
                navigateToUrl(url);
                closeBookmarksPanel();
            }
        });
    });

    bookmarksList.querySelectorAll('.delete-bookmark').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const index = parseInt(btn.getAttribute('data-index'));
            bookmarks.splice(index, 1);
            saveBookmarks();
            renderBookmarks();
            updateBookmarkButton();
        });
    });
}

function saveBookmarks() {
    localStorage.setItem('ahmedBrowserBookmarks', JSON.stringify(bookmarks));
}

function loadBookmarks() {
    const saved = localStorage.getItem('ahmedBrowserBookmarks');
    if (saved) {
        bookmarks = JSON.parse(saved);
        renderBookmarks();
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + T: New tab
    if ((e.ctrlKey || e.metaKey) && e.key === 't') {
        e.preventDefault();
        createNewTab();
    }
    
    // Ctrl/Cmd + W: Close tab
    if ((e.ctrlKey || e.metaKey) && e.key === 'w') {
        e.preventDefault();
        if (tabs.length > 1) {
            closeTab(activeTabId);
        }
    }
    
    // Ctrl/Cmd + L: Focus address bar
    if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        document.getElementById('urlInput').select();
    }
    
    // Ctrl/Cmd + R: Refresh
    if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        refresh();
    }
    
    // Ctrl/Cmd + D: Bookmark
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        toggleBookmark();
    }
});

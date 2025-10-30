// Function to check if admin session is valid (persists until logout or browser close)
function isAdminSessionValid() {
    return localStorage.getItem('adminAuthenticated') === 'true';
}

// Function to show admin active indicator
function showAdminActiveIndicator() {
    // Remove any existing admin indicator
    const existingIndicator = document.getElementById('admin-active-indicator');
    if (existingIndicator) {
        existingIndicator.remove();
    }

    // Create new admin active indicator
    const indicator = document.createElement('div');
    indicator.id = 'admin-active-indicator';
    indicator.innerHTML = `
        <i class="fas fa-user-shield"></i>
        <span>Admin Active</span>
        <span id="admin-session-timer">10:00</span>
    `;

    // Style the indicator
    indicator.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: linear-gradient(135deg, #ff69b4, #ff1493);
        color: white;
        padding: 8px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: bold;
        z-index: 10000;
        box-shadow: 0 2px 10px rgba(255, 105, 180, 0.3);
        display: flex;
        align-items: center;
        gap: 5px;
        animation: adminIndicatorSlideIn 0.5s ease-out;
    `;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes adminIndicatorSlideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(indicator);

    // Start countdown timer
    startAdminCountdown();
}

// Function to start admin countdown timer (no countdown needed, just show active)
function startAdminCountdown() {
    const timerElement = document.getElementById('admin-session-timer');
    if (!timerElement) return;

    timerElement.textContent = 'Active';
}

// Function to hide admin active indicator
function hideAdminActiveIndicator() {
    const indicator = document.getElementById('admin-active-indicator');
    if (indicator) {
        indicator.style.animation = 'adminIndicatorSlideOut 0.5s ease-in';
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.parentNode.removeChild(indicator);
            }
        }, 500);
    }
}

// Function to show admin notification with countdown
function showAdminNotification() {
    const notification = document.getElementById('admin-notification');
    const timerSpan = document.getElementById('session-timer');
    if (!notification || !timerSpan) return;

    const loginTime = sessionStorage.getItem('adminLoggedIn');
    if (!loginTime) return;

    const currentTime = Date.now();
    const sessionDuration = 10 * 60 * 1000; // 10 minutes in milliseconds
    const elapsed = currentTime - parseInt(loginTime);
    const remaining = sessionDuration - elapsed;

    if (remaining <= 0) {
        hideAdminNotification();
        return;
    }

    // Show notification
    notification.style.display = 'block';

    // Update timer every second
    const updateTimer = () => {
        const now = Date.now();
        const elapsedNow = now - parseInt(sessionStorage.getItem('adminLoggedIn'));
        const remainingNow = sessionDuration - elapsedNow;

        if (remainingNow <= 0) {
            hideAdminNotification();
            return;
        }

        const minutes = Math.floor(remainingNow / (60 * 1000));
        const seconds = Math.floor((remainingNow % (60 * 1000)) / 1000);
        timerSpan.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

        setTimeout(updateTimer, 1000);
    };

    updateTimer();
}

// Function to hide admin notification
function hideAdminNotification() {
    const notification = document.getElementById('admin-notification');
    if (notification) {
        notification.style.display = 'none';
    }
}

// Loading spinner functions
function showLoadingSpinner() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.add('show');
    }
}

function hideLoadingSpinner() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.remove('show');
    }
}

// Intercept all navigation links and buttons to show spinner
function interceptNavigation() {
    // Intercept all links
    const allLinks = document.querySelectorAll('a[href]');
    allLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Only show spinner for internal links (not external or anchors)
            const href = link.getAttribute('href');
            if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
                showLoadingSpinner();
            }
        });
    });

    // Intercept buttons that change location
    const locationButtons = document.querySelectorAll('button[onclick*="location.href"], button[onclick*="window.location"]');
    locationButtons.forEach(button => {
        button.addEventListener('click', () => {
            showLoadingSpinner();
        });
    });

    // Intercept form submissions that might navigate
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', () => {
            showLoadingSpinner();
        });
    });
}

// Mobile menu functionality
function initializeMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const menu = document.getElementById('nav-menu');
    
    if (!menuBtn || !menu) return;
    
    menuBtn.addEventListener('click', () => {
        menu.classList.toggle('active');
        const icon = menuBtn.querySelector('i');
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
    });
    
    // Close menu when clicking a link
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('active');
            const icon = menuBtn.querySelector('i');
            icon.classList.add('fa-bars');
            icon.classList.remove('fa-times');
        });
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !menuBtn.contains(e.target) && menu.classList.contains('active')) {
            menu.classList.remove('active');
            const icon = menuBtn.querySelector('i');
            icon.classList.add('fa-bars');
            icon.classList.remove('fa-times');
        }
    });
}

// Main initialization script
document.addEventListener('DOMContentLoaded', () => {
    // Show loading spinner on page load
    showLoadingSpinner();
    
    // Initialize mobile menu
    initializeMobileMenu();

    // Clear search input on page load to enable new search
    const searchInputElement = document.getElementById('search-input');
    if (searchInputElement) searchInputElement.value = '';
    // Check admin session on page load and show notification if valid
    if (isAdminSessionValid()) {
        showAdminNotification();
        // Don't show active indicator on non-admin pages
    }

    // Track visitor for analytics
    trackVisitor();

    // Initialize cart count on all pages
    updateCartCount();

    // Display cart if on cart page
    if (document.getElementById('cart-items')) {
        displayCart();
    }

    // Display products on products page
    if (document.getElementById('added-products-section-list')) {
        displayAddedProductsOnProductsPage();
    }

    // Display latest products on home page
    if (document.getElementById('latest-products')) {
        displayLatestProductsOnHome();
    }



    // Handle admin access
    const adminLink = document.querySelector('a[href="admin.html"]');
    if (adminLink) {
        adminLink.addEventListener('click', handleAdminAccess);
    }

    // Handle search functionality
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', handleSearch);
        searchInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                handleSearch();
            }
        });

        // Populate datalist with all products
        populateDatalist();
    }

    // Intercept navigation links and buttons
    interceptNavigation();
});

// Hide loading spinner when page is fully loaded
window.addEventListener('load', () => {
    hideLoadingSpinner();
});

// Show spinner on page unload (when navigating away)
window.addEventListener('beforeunload', () => {
    showLoadingSpinner();
});

// Note: Using sessionStorage for cart and admin sessions, so they clear automatically on browser close

// Function to track visitor analytics
function trackVisitor() {
    const visitorId = sessionStorage.getItem('visitorId') || generateVisitorId();
    const deviceType = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop';

    const visitorData = {
        id: visitorId,
        device: deviceType,
        userAgent: navigator.userAgent,
        firstVisit: sessionStorage.getItem('firstVisit') || new Date().toISOString(),
        lastVisit: new Date().toISOString(),
        visitCount: parseInt(sessionStorage.getItem('visitCount') || '0') + 1,
        pageViews: parseInt(sessionStorage.getItem('pageViews') || '0') + 1
    };

    // Store visitor data
    sessionStorage.setItem('visitorId', visitorId);
    sessionStorage.setItem('firstVisit', visitorData.firstVisit);
    sessionStorage.setItem('lastVisit', visitorData.lastVisit);
    sessionStorage.setItem('visitCount', visitorData.visitCount.toString());
    sessionStorage.setItem('pageViews', visitorData.pageViews.toString());
    sessionStorage.setItem('deviceType', deviceType);

    // Update global visitor analytics
    updateGlobalVisitorAnalytics(visitorData);
}

// Function to generate unique visitor ID
function generateVisitorId() {
    return 'visitor_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Function to update global visitor analytics
function updateGlobalVisitorAnalytics(visitorData) {
    const globalAnalytics = JSON.parse(sessionStorage.getItem('globalAnalytics')) || {
        totalVisitors: 0,
        uniqueVisitors: new Set(),
        mobileVisitors: 0,
        desktopVisitors: 0,
        totalPageViews: 0
    };

    // Update unique visitors
    if (!globalAnalytics.uniqueVisitors.has(visitorData.id)) {
        globalAnalytics.uniqueVisitors.add(visitorData.id);
        globalAnalytics.totalVisitors++;
    }

    // Update device counts
    if (visitorData.device === 'Mobile') {
        globalAnalytics.mobileVisitors++;
    } else {
        globalAnalytics.desktopVisitors++;
    }

    globalAnalytics.totalPageViews++;

    // Convert Set to array for storage
    const analyticsToStore = {
        ...globalAnalytics,
        uniqueVisitors: Array.from(globalAnalytics.uniqueVisitors)
    };

    sessionStorage.setItem('globalAnalytics', JSON.stringify(analyticsToStore));
}



// Function to remove a product
function removeProduct(index) {
    if (confirm('Are you sure you want to remove this product?')) {
        // Remove from addedProducts array
        if (addedProducts && addedProducts.length > index) {
            const removedProduct = addedProducts.splice(index, 1)[0];

            // Remove from productStock
            if (productStock && productStock[removedProduct.name]) {
                delete productStock[removedProduct.name];
            }

            // Update localStorage
            localStorage.setItem('addedProducts', JSON.stringify(addedProducts));
            localStorage.setItem('productStock', JSON.stringify(productStock));

            // Refresh displays
            displayAddedProducts();
            displayAddedProductsOnProductsPage();
            displayLatestProductsOnHome();

            alert('Product removed successfully!');
        }
    }
}



// Function to show notifications
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: bold;
        z-index: 10000;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.3s ease-out;
    `;

    // Set background color based on type
    if (type === 'success') {
        notification.style.backgroundColor = '#28a745';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#dc3545';
    } else {
        notification.style.backgroundColor = '#007bff';
    }

    // Add animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    // Add to page
    document.body.appendChild(notification);

    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);

    // Add slideOut animation
    style.textContent += `
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        @keyframes adminIndicatorSlideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
}

// Function to populate datalist with all products
function populateDatalist() {
    const datalist = document.getElementById('product-names');
    if (!datalist) return;

    // Clear existing dynamic options (keep static ones)
    const staticOptions = datalist.querySelectorAll('option:not([data-dynamic])');
    datalist.innerHTML = '';
    staticOptions.forEach(option => datalist.appendChild(option));

    // Add dynamic options from added products
    const addedProducts = JSON.parse(localStorage.getItem('addedProducts')) || [];
    addedProducts.forEach(product => {
        const option = document.createElement('option');
        option.value = product.name;
        option.setAttribute('data-dynamic', 'true');
        datalist.appendChild(option);
    });
}

// Function to get all products (static + added)
function getAllProducts() {
    const staticProducts = [
        { name: 'Elegant Wedding Gown', price: 300, image: 'img/0-6495_gown-wedding-dress-png-clip-art-wedding-gown-png.png' },
        { name: 'Vintage Wedding Gown', price: 250, image: 'img/goun 3.webp' },
        { name: 'Modern Wedding Gown', price: 400, image: 'img/goun 4.jpeg' },
        { name: 'Classic Wedding Gown', price: 350, image: 'img/goun 5.jpg' },
        { name: 'Groom Gown', price: 180, image: 'img/goun 6.jpg' },
        { name: 'Bridal goun', price: 50, image: 'img/goun 9.jpeg' },
        { name: 'Meermaid goun', price: 30, image: 'img/goun7.jpeg' },
        { name: 'Long tail dress', price: 80, image: 'img/goun2.jpg' }
    ];
    const addedProducts = JSON.parse(localStorage.getItem('addedProducts')) || [];
    return [...staticProducts, ...addedProducts];
}

// Function to handle search
function handleSearch() {
    const searchInput = document.getElementById('search-input');
    const searchTerm = searchInput.value.toLowerCase().trim();
    const allProducts = getAllProducts();

    // Check for exact match (case insensitive) and redirect to product page
    const exactMatch = allProducts.find(product => product.name.toLowerCase() === searchTerm);
    if (exactMatch) {
        const encodedName = encodeURIComponent(exactMatch.name);
        const encodedImage = encodeURIComponent(exactMatch.image);
        window.location.href = `product.html?product=${encodedName}&price=${exactMatch.price}&image=${encodedImage}`;
        return;
    }

    // If no exact match, filter products on the page
    const productsElements = document.querySelectorAll('.product-list .product');

    if (searchTerm === '') {
        // Show all products if search is empty
        productsElements.forEach(product => {
            product.style.display = 'block';
        });
        return;
    }

    let foundProduct = null;
    productsElements.forEach(product => {
        const productName = product.querySelector('h2').textContent.toLowerCase();
        const productAltNames = allProducts.map(p => p.name.toLowerCase());
        const matches = productName.includes(searchTerm) || productAltNames.some(altName => altName.includes(searchTerm));
        if (matches && !foundProduct) {
            // Try to find the product object for redirect
            foundProduct = allProducts.find(p => p.name.toLowerCase() === productName);
        }
        product.style.display = matches ? 'block' : 'none';
    });

    // If a matching product is found, enable click/enter to redirect
    if (foundProduct) {
        searchInput.onkeydown = function(event) {
            if (event.key === 'Enter') {
                const encodedName = encodeURIComponent(foundProduct.name);
                const encodedImage = encodeURIComponent(foundProduct.image);
                window.location.href = `product.html?product=${encodedName}&price=${foundProduct.price}&image=${encodedImage}`;
            }
        };
        // Optionally, show a clickable suggestion
        searchInput.style.cursor = 'pointer';
        searchInput.onclick = function() {
            const encodedName = encodeURIComponent(foundProduct.name);
            const encodedImage = encodeURIComponent(foundProduct.image);
            window.location.href = `product.html?product=${encodedName}&price=${foundProduct.price}&image=${encodedImage}`;
        };
    } else {
        searchInput.onkeydown = null;
        searchInput.onclick = null;
        searchInput.style.cursor = 'auto';
    }
}

// Function to handle admin access
function handleAdminAccess(event) {
    event.preventDefault();
    // Directly redirect to admin page - authentication will be handled there
    window.location.href = 'admin.html';
}



// Product management functionality
let allProducts = [];
let productStock = JSON.parse(localStorage.getItem('productStock')) || {};
let salesData = JSON.parse(localStorage.getItem('salesData')) || [];

// Function to check if admin session is valid (within 10 minutes)
function isAdminSessionValid() {
    const loginTime = sessionStorage.getItem('adminLoggedIn');
    if (!loginTime) return false;
    const currentTime = Date.now();
    const sessionDuration = 10 * 60 * 1000; // 10 minutes in milliseconds
    return (currentTime - parseInt(loginTime)) < sessionDuration;
}

// Static products list for stock management
const staticProducts = [
    'Elegant Wedding Gown',
    'Vintage Wedding Gown',
    'Modern Wedding Gown',
    'Classic Wedding Gown',
    'Groom Gown',
    'Bridal goun',
    'Meermaid goun',
    'Long tail dress'
];

// Initialize stock for static products if not set
staticProducts.forEach(product => {
    if (!(product in productStock)) {
        productStock[product] = 10;
    }
});
localStorage.setItem('productStock', JSON.stringify(productStock));

// Function to adjust stock
function adjustStock(productName, delta) {
    if (!isAdminSessionValid()) return;
    productStock[productName] = (productStock[productName] || 0) + delta;
    if (productStock[productName] < 0) productStock[productName] = 0;
    localStorage.setItem('productStock', JSON.stringify(productStock));
    updateStaticStockDisplays();
    displayAddedProductsOnProductsPage();
    displayLatestProductsOnHome();
    showNotification(`Stock for ${productName} updated to ${productStock[productName]}`, 'success');
}

// Function to update stock displays for static products
function updateStaticStockDisplays() {
    staticProducts.forEach(product => {
        const productElements = document.querySelectorAll('.product');
        productElements.forEach(productEl => {
            const h2 = productEl.querySelector('h2');
            if (h2 && h2.textContent === product) {
                const stockInfo = productEl.querySelector('.stock-info');
                if (stockInfo) {
                    stockInfo.textContent = `${productStock[product]} in stock`;
                }
            }
        });
    });
}

// Function to show/hide admin stock controls
function toggleAdminStockControls() {
    const controls = document.querySelectorAll('.admin-stock-controls');
    const isAdmin = isAdminSessionValid();
    controls.forEach(control => {
        control.style.display = isAdmin ? 'block' : 'none';
    });
}

// Initialize static stock on page load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize stock for static products if not set
    staticProducts.forEach(product => {
        if (!(product in productStock)) {
            productStock[product] = 10;
        }
    });
    localStorage.setItem('productStock', JSON.stringify(productStock));
    updateStaticStockDisplays();
});



// Function to fetch products from API
async function fetchProducts() {
    try {
        const response = await fetch('/api/products');
        if (response.ok) {
            allProducts = await response.json();
            return allProducts;
        } else {
            console.error('Failed to fetch products');
            return [];
        }
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

// Function to display added products on products page
async function displayAddedProductsOnProductsPage() {
    const container = document.getElementById('added-products-section-list');
    if (!container) return;

    // Fetch products from API
    const products = await fetchProducts();
    container.innerHTML = '';

    // Filter out static products (those without created_at or with older dates)
    const addedProducts = products.filter(product => {
        // Consider products added after a certain date as "added" products
        // For now, we'll consider all products as they are in the database
        return true;
    });

    // Sort by most recent first
    const sortedProducts = addedProducts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const isAdminLoggedIn = isAdminSessionValid();

    sortedProducts.forEach((product) => {
        const currentStock = product.stock || 0;
        if (currentStock <= 0) return; // Don't display if out of stock

        const productDiv = document.createElement('div');
        productDiv.className = 'product';
        let buttonsHtml = `<button class="view-product" onclick="window.location.href='product.html?product=${encodeURIComponent(product.name)}&price=${product.price}&image=${encodeURIComponent(product.image)}'">View</button>`;
        if (isAdminLoggedIn) {
            buttonsHtml += `<button class="remove-product" onclick="removeProduct(${product.id})">Remove</button>`;
        }
        productDiv.innerHTML = `
            <a href="product.html?product=${encodeURIComponent(product.name)}&price=${product.price}&image=${encodeURIComponent(product.image)}">
                <img src="${product.image}" alt="${product.name}">
                <h2>${product.name}</h2>
            </a>
            <p>Ksh ${product.price.toFixed(2)}</p>
            <p class="stock-info">Stock: ${currentStock}</p>
            ${buttonsHtml}
        `;
        container.appendChild(productDiv);
    });

    // Update datalist after displaying products
    if (typeof populateDatalist === 'function') {
        populateDatalist();
    }
}

// Function to display latest products on home page
async function displayLatestProductsOnHome() {
    const section = document.getElementById('latest-products-section');
    const container = document.getElementById('latest-products');
    if (!section || !container) return;

    // Fetch products from API
    const products = await fetchProducts();

    // Filter products with stock > 0
    const availableProducts = products.filter(product => (product.stock || 0) > 0);
    const isAdminLoggedIn = isAdminSessionValid();

    if (availableProducts.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    container.innerHTML = '';

    // Show last 4 added products (most recent first)
    availableProducts.slice(-4).reverse().forEach((product) => {
        const currentStock = product.stock || 0;

        const productDiv = document.createElement('div');
        productDiv.className = 'product';
        let buttonsHtml = `<button class="view-product" onclick="window.location.href='product.html?product=${encodeURIComponent(product.name)}&price=${product.price}&image=${encodeURIComponent(product.image)}'">View</button>`;
        if (isAdminLoggedIn) {
            buttonsHtml += `<button class="remove-product" onclick="removeProduct(${product.id})">Remove</button>`;
        }
        productDiv.innerHTML = `
            <a href="product.html?product=${encodeURIComponent(product.name)}&price=${product.price}&image=${encodeURIComponent(product.image)}">
                <img src="${product.image}" alt="${product.name}">
                <h2>${product.name}</h2>
            </a>
            <p>Ksh ${product.price.toFixed(2)}</p>
            <p class="stock-info">Stock: ${currentStock}</p>
            ${buttonsHtml}
        `;
        container.appendChild(productDiv);
    });

    // Update datalist after displaying products
    if (typeof populateDatalist === 'function') {
        populateDatalist();
    }
}



// Function to remove product
async function removeProduct(productId) {
    if (confirm('Are you sure you want to remove this product?')) {
        try {
            const response = await fetch(`/api/products/${productId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                displayAddedProductsOnProductsPage();
                displayLatestProductsOnHome();
                showNotification('Product removed successfully!', 'success');
            } else {
                showNotification('Failed to remove product', 'error');
            }
        } catch (error) {
            console.error('Error removing product:', error);
            showNotification('Failed to remove product', 'error');
        }
    }
}

// Function to display sales analytics
function displaySalesAnalytics() {
    const analyticsGrid = document.getElementById('analytics-grid');
    if (!analyticsGrid) return;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const currentWeek = Math.floor(now.getDate() / 7);

    let dailySales = 0;
    let weeklySales = 0;
    let monthlySales = 0;
    let yearlySales = 0;

    salesData.forEach(sale => {
        const saleDate = new Date(sale.date);
        const saleYear = saleDate.getFullYear();
        const saleMonth = saleDate.getMonth();
        const saleWeek = Math.floor(saleDate.getDate() / 7);

        if (saleYear === currentYear) {
            yearlySales += sale.amount;
            if (saleMonth === currentMonth) {
                monthlySales += sale.amount;
                if (saleWeek === currentWeek) {
                    weeklySales += sale.amount;
                    if (saleDate.toDateString() === now.toDateString()) {
                        dailySales += sale.amount;
                    }
                }
            }
        }
    });

    analyticsGrid.innerHTML = `
        <div class="analytics-item">
            <h3>Daily Sales</h3>
            <p>Ksh ${dailySales.toFixed(2)}</p>
        </div>
        <div class="analytics-item">
            <h3>Weekly Sales</h3>
            <p>Ksh ${weeklySales.toFixed(2)}</p>
        </div>
        <div class="analytics-item">
            <h3>Monthly Sales</h3>
            <p>Ksh ${monthlySales.toFixed(2)}</p>
        </div>
        <div class="analytics-item">
            <h3>Yearly Sales</h3>
            <p>Ksh ${yearlySales.toFixed(2)}</p>
        </div>
    `;
}

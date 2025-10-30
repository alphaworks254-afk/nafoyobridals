// Load and display products
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to fetch products');
        
        const products = await response.json();
        displayProducts(products);
        updateSearchDatalist(products);
        // Show success notification when products load
        showNotification('Products loading successful', true);
    } catch (error) {
        console.error('Error loading products:', error);
        // Show failure notification (styled as error)
        showNotification('Failed to load products. Please try again later.', false);
    }
}

// Display products in the grid
function displayProducts(products) {
    const productsContainer = document.querySelector('.all-products .product-list');
    const newProductsSection = document.querySelector('.new-products');

    if (!products.length) {
        productsContainer.innerHTML = '<p class="no-products">No products available</p>';
        return;
    }

    // Sort products by date to separate new products
    const sortedProducts = [...products].sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Get products from the last 7 days for the new products section
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const newProducts = sortedProducts.filter(product =>
        new Date(product.createdAt) > sevenDaysAgo
    );

    // Display new products if any
    if (newProducts.length) {
        newProductsSection.innerHTML = `
            <h2>New Arrivals</h2>
            <div class="product-list">
                ${newProducts.map(product => createProductCard(product)).join('')}
            </div>
        `;
        newProductsSection.style.display = 'block';
    } else {
        newProductsSection.style.display = 'none';
    }

    // Display all products
    productsContainer.innerHTML = products
        .map(product => createProductCard(product))
        .join('');
}

// Create a product card HTML
function createProductCard(product) {
    return `
        <div class="product">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <h2>${product.name}</h2>
            <p>Ksh ${product.price.toLocaleString()}</p>
            <p class="stock-info">${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</p>
            <div class="product-actions">
                <button class="view-product" onclick="window.location.href='product.html?product=${encodeURIComponent(product.name)}&price=${product.price}&image=${encodeURIComponent(product.image)}'">View</button>
                <button class="add-to-cart" onclick="addToCart('${product.name}', ${product.price}, '${product.image}', null, 1, undefined, this)">Add to Cart</button>
            </div>
            <div class="admin-stock-controls" style="display: none;">
                <button onclick="adjustStock('${product.name}', 1)">+</button>
                <button onclick="adjustStock('${product.name}', -1)">-</button>
            </div>
        </div>
    `;
}

// Update search datalist with product names
function updateSearchDatalist(products) {
    const datalist = document.getElementById('product-names');
    datalist.innerHTML = products
        .map(product => `<option value="${product.name}">`)
        .join('');
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
}

// Show notification
function showNotification(message, success = true) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.background = success ? '#28a745' : '#dc3545';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Initialize search functionality
function initSearch() {
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            const productName = card.querySelector('h3').textContent.toLowerCase();
            card.style.display = productName.includes(query) ? 'block' : 'none';
        });
    });
}

// Listen for storage changes to reload products
window.addEventListener('storage', (e) => {
    if (e.key === 'products') {
        loadProducts();
        showNotification('New product added!', true);
    }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    initSearch();
});
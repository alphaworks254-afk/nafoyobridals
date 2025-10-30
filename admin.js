// Admin functionality
let adminProducts = [];
let adminSalesData = JSON.parse(localStorage.getItem('adminSalesData')) || [];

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

    adminSalesData.forEach(sale => {
        const saleDate = new Date(sale.date);
        const saleYear = saleDate.getFullYear();
        const saleMonth = saleDate.getMonth();
        const saleWeek = Math.floor(saleDate.getDate() / 7);

        if (saleYear === currentYear) {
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

    let totalIncomes = 0;
    adminSalesData.forEach(sale => {
        totalIncomes += sale.amount;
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
            <h3>Total Incomes</h3>
            <p>Ksh ${totalIncomes.toFixed(2)}</p>
        </div>
    `;
}

// Function to add a new product
async function addProduct(name, price, imageFile) {
    const submitBtn = document.querySelector('#add-product-form button[type="submit"]');
    const originalText = submitBtn ? submitBtn.textContent : 'Add Product';

    // Create and show a full-screen loading overlay
    function showLoadingOverlay() {
        let overlay = document.getElementById('add-product-loading-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'add-product-loading-overlay';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.45);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 100000;
            `;
            const spinner = document.createElement('div');
            spinner.style.cssText = `
                width: 80px;
                height: 80px;
                border-radius: 50%;
                border: 8px solid rgba(255,255,255,0.2);
                border-top-color: white;
                animation: spin 1s linear infinite;
            `;
            const style = document.createElement('style');
            style.textContent = `@keyframes spin { from { transform: rotate(0deg);} to { transform: rotate(360deg);} }`;
            overlay.appendChild(style);
            overlay.appendChild(spinner);
            document.body.appendChild(overlay);
        }
        if (submitBtn) {
            submitBtn.textContent = 'Adding Product...';
            submitBtn.disabled = true;
        }
    }

    function hideLoadingOverlay() {
        const overlay = document.getElementById('add-product-loading-overlay');
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (submitBtn) {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }

    showLoadingOverlay();

    try {
        // Use FormData to send multipart/form-data including the file
        const form = new FormData();
        form.append('name', name);
        form.append('price', price);
        form.append('image', imageFile, imageFile.name);

        const response = await fetch('/api/products/upload', {
            method: 'POST',
            body: form
        });

        if (response.ok) {
            const result = await response.json();
            showNotification('Product uploaded successfully! Redirecting to products page...', 'success');
            document.getElementById('add-product-form').reset();
            setTimeout(() => {
                hideLoadingOverlay();
                window.location.href = 'products.html';
            }, 800);
        } else {
            const error = await response.json().catch(() => ({}));
            showNotification(error.error || 'Failed to upload product', 'error');
            hideLoadingOverlay();
        }
    } catch (err) {
        console.error('Upload error:', err);
        showNotification('Failed to add product. Please try again.', 'error');
        hideLoadingOverlay();
    }
}

// Function to handle add product form submission
function handleAddProductForm(event) {
    event.preventDefault();
    const name = document.getElementById('product-name').value;
    const price = document.getElementById('product-price').value;
    const imageFile = document.getElementById('product-image').files[0];

    if (name && price && imageFile) {
        addProduct(name, price, imageFile);
    } else {
        alert('Please fill in all fields.');
    }
}

// Function to handle logout
function handleLogout() {
    // Placeholder logout functionality
    sessionStorage.removeItem('adminLoggedIn'); // Remove admin logged in flag
    alert('Logged out successfully!');
    window.location.href = 'index.html';
}

// Function to handle add product icon click
function handleAddProductIcon() {
    document.getElementById('add-product-form').scrollIntoView({ behavior: 'smooth' });
}

// Initialize admin page
document.addEventListener('DOMContentLoaded', () => {
    // Check if admin session is valid
    if (isAdminSessionValid()) {
        // Session is valid, proceed to show admin features
        initializeAdminPage();
    } else {
        // Session invalid, redirect to index.html
        window.location.href = 'index.html';
        return;
    }

    // Set up periodic session check every minute
    setInterval(() => {
        if (!isAdminSessionValid()) {
            alert('Your admin session has expired. Redirecting to home page.');
            window.location.href = 'index.html';
        }
    }, 60000); // Check every 60 seconds
});

// Function to check if admin session is valid (within 10 minutes)
function isAdminSessionValid() {
    const loginTime = sessionStorage.getItem('adminLoggedIn');
    if (!loginTime) return false;
    const currentTime = Date.now();
    const sessionDuration = 10 * 60 * 1000; // 10 minutes in milliseconds
    return (currentTime - parseInt(loginTime)) < sessionDuration;
}

// Function to initialize admin page features
function initializeAdminPage() {
    // Show admin notification with countdown
    showAdminNotification();

    // Display sales analytics
    displaySalesAnalytics();

    // Load admin products list
    loadAdminProducts();
    // Load knowledge base entries for admin editing
    if (typeof loadKB === 'function') loadKB();

    const addProductForm = document.getElementById('add-product-form');
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProductForm);
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    const addProductIcon = document.getElementById('add-product-icon');
    if (addProductIcon) {
        addProductIcon.addEventListener('click', handleAddProductIcon);
    }
}

// Fetch and render products for admin management
async function loadAdminProducts() {
    const container = document.getElementById('admin-products-list');
    if (!container) return;
    container.innerHTML = '<p>Loading products...</p>';

    try {
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error('Failed to fetch products');
        const products = await res.json();

        if (!products || products.length === 0) {
            container.innerHTML = '<p>No products found.</p>';
            return;
        }

        container.innerHTML = '';
        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'admin-product-card';
            card.innerHTML = `
                <img src="${product.image}" alt="${product.name}" />
                <div class="meta">
                    <h3>${product.name}</h3>
                    <p>Ksh ${product.price.toFixed(2)}</p>
                    <p>Stock: ${product.stock || 0}</p>
                </div>
                <div class="actions">
                    <button class="btn delete-btn" data-id="${product.id}">Delete</button>
                </div>
            `;
            container.appendChild(card);
        });

        // attach delete handlers
        container.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.target.getAttribute('data-id');
                if (!confirm('Are you sure you want to delete this product?')) return;
                try {
                    const delRes = await fetch(`/api/products/${id}`, { method: 'DELETE' });
                    if (delRes.ok) {
                        showNotification('Product deleted', 'success');
                        loadAdminProducts();
                    } else {
                        showNotification('Failed to delete product', 'error');
                    }
                } catch (err) {
                    console.error('Delete error:', err);
                    showNotification('Failed to delete product', 'error');
                }
            });
        });

    } catch (err) {
        console.error('Error loading admin products:', err);
        container.innerHTML = '<p>Failed to load products.</p>';
    }
}

// ------------ Knowledge Base admin functions ------------
async function loadKB() {
    const res = await fetch('/api/kb');
    if (!res.ok) return;
    const kb = await res.json();
    const container = document.getElementById('kb-list');
    if (!container) return;
    container.innerHTML = '';
    if (!Array.isArray(kb) || kb.length === 0) {
        container.innerHTML = '<p>No KB entries found.</p>';
        return;
    }
    kb.forEach(entry => {
        const el = document.createElement('div');
        el.className = 'kb-entry';
        const patterns = Array.isArray(entry.patterns) ? entry.patterns.join(', ') : (entry.patterns || '');
        el.innerHTML = `\
            <div class="kb-patterns"><strong>Patterns:</strong> ${patterns}</div>\
            <div class="kb-answer"><strong>Answer:</strong> ${entry.answer}</div>\
            <div class="kb-actions">\
                <button data-id="${entry.id}" class="kb-edit">Edit</button>\
                <button data-id="${entry.id}" class="kb-delete">Delete</button>\
            </div>`;
        container.appendChild(el);
    });

    // attach handlers
    container.querySelectorAll('.kb-delete').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.target.dataset.id;
            if (!confirm('Delete this KB entry?')) return;
            try {
                const delRes = await fetch(`/api/kb/${id}`, { method: 'DELETE' });
                if (delRes.ok) {
                    showNotification('KB entry deleted', 'success');
                    loadKB();
                } else {
                    showNotification('Failed to delete KB entry', 'error');
                }
            } catch (err) {
                console.error('KB delete error:', err);
                showNotification('Failed to delete KB entry', 'error');
            }
        });
    });

    container.querySelectorAll('.kb-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            const entry = kb.find(x => x.id == id);
            if (!entry) return;
            // populate form for editing
            document.getElementById('kb-patterns').value = Array.isArray(entry.patterns) ? entry.patterns.join(', ') : (entry.patterns || '');
            document.getElementById('kb-answer').value = entry.answer || '';
            document.getElementById('kb-add-form').dataset.editId = id;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

// KB add/edit form handler
const kbForm = document.getElementById('kb-add-form');
if (kbForm) {
    kbForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const patternsRaw = document.getElementById('kb-patterns').value;
        const patterns = patternsRaw.split(',').map(s => s.trim()).filter(Boolean);
        const answer = document.getElementById('kb-answer').value.trim();
        const editId = kbForm.dataset.editId;
        try {
            if (editId) {
                const res = await fetch(`/api/kb/${editId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ patterns, answer })
                });
                if (!res.ok) throw new Error('Update failed');
                delete kbForm.dataset.editId;
                showNotification('KB entry updated', 'success');
            } else {
                const res = await fetch('/api/kb', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ patterns, answer })
                });
                if (!res.ok) throw new Error('Create failed');
                showNotification('KB entry added', 'success');
            }
            kbForm.reset();
            loadKB();
        } catch (err) {
            console.error('KB submit error:', err);
            showNotification('Failed to save KB entry', 'error');
        }
    });
}

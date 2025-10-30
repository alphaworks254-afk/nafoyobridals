// Simple Admin Authentication
document.addEventListener('DOMContentLoaded', function() {
    const adminPassword = 'Nafoyomareba';
    
    // Create and add the login form HTML
    document.body.insertAdjacentHTML('beforeend', `
        <div id="adminLoginPopup" style="
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            z-index: 9999;
            justify-content: center;
            align-items: center;
        ">
            <div style="
                background: white;
                padding: 2rem;
                border-radius: 8px;
                width: 90%;
                max-width: 400px;
                text-align: center;
            ">
                <h2 style="color: #ff69b4; margin-bottom: 1.5rem;">Admin Login</h2>
                <form id="adminLoginForm">
                    <input type="password" 
                           placeholder="Enter Password" 
                           id="adminPasswordInput"
                           style="
                               width: 100%;
                               padding: 0.8rem;
                               margin-bottom: 1rem;
                               border: 2px solid #ff69b4;
                               border-radius: 4px;
                           "
                           required
                    >
                    <div id="loginError" style="
                        color: red;
                        margin-bottom: 1rem;
                        display: none;
                    "></div>
                    <button type="submit" style="
                        background: #ff69b4;
                        color: white;
                        border: none;
                        padding: 1rem 2rem;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 1rem;
                    ">Login</button>
                </form>
            </div>
        </div>
    `);

    // Get DOM elements
    const adminLink = document.querySelector('a[href="admin.html"]');
    const loginPopup = document.getElementById('adminLoginPopup');
    const loginForm = document.getElementById('adminLoginForm');
    const loginError = document.getElementById('loginError');
    const passwordInput = document.getElementById('adminPasswordInput');

    // Update admin link to point to new admin page
    if (adminLink) {
        adminLink.href = 'new-admin.html';
        adminLink.addEventListener('click', function(e) {
            e.preventDefault();
            showLoginPopup();
        });
    }

    function showLoginPopup() {
        loginPopup.style.display = 'flex';
        passwordInput.focus();
    }

    function hideLoginPopup() {
        loginPopup.style.display = 'none';
        passwordInput.value = '';
        loginError.style.display = 'none';
    }

    // Handle login form submission
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (passwordInput.value === adminPassword) {
            localStorage.setItem('adminAuthenticated', 'true');
            loginError.style.color = '#28a745';
            loginError.textContent = 'Login successful!';
            loginError.style.display = 'block';
            
            setTimeout(() => {
                hideLoginPopup();
                window.location.href = 'new-admin.html';
            }, 500);
        } else {
            loginError.style.color = '#dc3545';
            loginError.textContent = 'Incorrect password. Please try again.';
            loginError.style.display = 'block';
            passwordInput.value = '';
            passwordInput.focus();
        }
    });

    // Close popup when clicking outside
    loginPopup.addEventListener('click', function(e) {
        if (e.target === loginPopup) {
            hideLoginPopup();
        }
    });

    // Close popup with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && loginPopup.style.display === 'flex') {
            hideLoginPopup();
        }
    });
});
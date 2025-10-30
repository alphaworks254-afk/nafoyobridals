// Admin Authentication Popup
(function() {
    let timeoutId = null;
    let attempts = 0;
    const adminPassword = 'Nafoyomareba';
    const maxAttempts = 3;
    const baseUrl = window.location.origin;

    // Initialize when the DOM is loaded
    document.addEventListener('DOMContentLoaded', function() {
        setupLoginPopup();
        setupEventListeners();
    });

    function setupLoginPopup() {
        const popupHtml = `
            <div id="adminLoginPopup" class="admin-login-popup">
                <div class="login-form">
                    <h2>Admin Login</h2>
                    <form id="adminLoginForm">
                        <input type="password" id="adminPassword" placeholder="Enter admin password" required>
                        <div id="loginError" class="login-error"></div>
                        <div id="loginTimer" class="timer"></div>
                        <button type="submit">Login</button>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', popupHtml);
    }

    function setupEventListeners() {
        const adminLink = document.querySelector('a[href="admin.html"]');
        if (adminLink) {
            adminLink.addEventListener('click', function(e) {
                e.preventDefault();
                showLoginPopup();
            });
        }

        const loginForm = document.getElementById('adminLoginForm');
        const popup = document.getElementById('adminLoginPopup');

        loginForm.addEventListener('submit', handleLogin);
        popup.addEventListener('click', handleOutsideClick);
        document.addEventListener('keydown', handleEscapeKey);
    }

    function showLoginPopup() {
        const popup = document.getElementById('adminLoginPopup');
        const passwordInput = document.getElementById('adminPassword');
        const loginError = document.getElementById('loginError');

        attempts = 0;
        popup.style.display = 'flex';
        passwordInput.value = '';
        loginError.style.display = 'none';
        startTimer();
        passwordInput.focus();
    }

    function startTimer() {
        if (timeoutId) clearTimeout(timeoutId);
        
        let timeLeft = 60;
        const timerDisplay = document.getElementById('loginTimer');
        
        function tick() {
            if (timeLeft > 0) {
                timerDisplay.textContent = `Time remaining: ${timeLeft} seconds`;
                timeLeft--;
                timeoutId = setTimeout(tick, 1000);
            } else {
                hideLoginPopup();
            }
        }
        tick();
    }

    function handleLogin(e) {
        e.preventDefault();
        const passwordInput = document.getElementById('adminPassword');
        const loginError = document.getElementById('loginError');

        if (passwordInput.value === adminPassword) {
            // Store authentication
            localStorage.setItem('adminAuthenticated', 'true');
            // Set a success message
            loginError.textContent = 'Login successful! Redirecting...';
            loginError.style.color = '#28a745';
            loginError.style.display = 'block';
            // Clear timer
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
            // Redirect after a brief delay
            setTimeout(() => {
                window.location.href = baseUrl + '/admin.html';
            }, 500);
        } else {
            attempts++;
            passwordInput.value = '';
            loginError.style.color = '#dc3545';
            
            if (attempts >= maxAttempts) {
                loginError.textContent = 'Too many failed attempts. Please try again later.';
                loginError.style.display = 'block';
                setTimeout(hideLoginPopup, 2000);
            } else {
                loginError.textContent = `Incorrect password. ${maxAttempts - attempts} attempts remaining.`;
                loginError.style.display = 'block';
            }
        }
    }

    function handleOutsideClick(e) {
        if (e.target.id === 'adminLoginPopup') {
            hideLoginPopup();
        }
    }

    function handleEscapeKey(e) {
        if (e.key === 'Escape') {
            const popup = document.getElementById('adminLoginPopup');
            if (popup.style.display === 'flex') {
                hideLoginPopup();
            }
        }
    }

    function hideLoginPopup() {
        const popup = document.getElementById('adminLoginPopup');
        popup.style.display = 'none';
        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }
    }
})();
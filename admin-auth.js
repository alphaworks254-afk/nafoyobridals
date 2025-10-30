// Simple Admin Authentication System
// Wait for page to be fully loaded
window.onload = function() {
    const adminPassword = 'Nafoyomareba';
    const maxAttempts = 3;
    const lockoutDuration = 5 * 60 * 1000; // 5 minutes in milliseconds
    const inputDuration = 60 * 1000; // 1 minute in milliseconds

    const overlay = document.getElementById('adminLoginOverlay');
    const loginForm = document.getElementById('adminLoginForm');
    const loginError = document.getElementById('loginError');
    const adminContent = document.querySelector('.admin-content');
    const passwordInput = document.getElementById('adminPassword');
    let timeoutId = null;

    let attempts = parseInt(localStorage.getItem('loginAttempts') || '0');
    let lockoutUntil = parseInt(localStorage.getItem('lockoutUntil') || '0');

    // Timer display
    function updateTimer(timeLeft) {
        const seconds = Math.ceil(timeLeft / 1000);
        loginError.textContent = `Time remaining: ${seconds} seconds`;
        loginError.style.display = 'block';
        loginError.style.color = '#666';
    }

    // Initialize page state
    function initializePageState() {
        // Always hide content first
        adminContent.style.display = 'none';
        
        // Check if user is locked out
        if (lockoutUntil > Date.now()) {
            showLockoutMessage();
            return;
        }

        // Check if user is authenticated (persists until logout or browser close)
        if (localStorage.getItem('adminAuthenticated') === 'true') {
            overlay.style.display = 'none';
            adminContent.style.display = 'block';
        } else {
            // Show overlay and start timer
            overlay.style.display = 'flex';
            loginError.style.display = 'none';
            
            // Clear any existing timeout
            if (timeoutId) {
                clearTimeout(timeoutId);
            }

            // Start the timer
            const startTime = Date.now();
            function tick() {
                const timeLeft = inputDuration - (Date.now() - startTime);
                if (timeLeft > 0) {
                    updateTimer(timeLeft);
                    timeoutId = setTimeout(tick, 1000);
                } else {
                    window.location.href = 'index.html';
                }
            }
            tick();
        }
    }

    // Show lockout message
    function showLockoutMessage() {
        const remainingTime = Math.ceil((lockoutUntil - Date.now()) / 1000 / 60);
        loginError.textContent = `Too many failed attempts. Please try again in ${remainingTime} minutes.`;
        loginError.style.display = 'block';
        passwordInput.disabled = true;
        loginForm.querySelector('button').disabled = true;
    }

    // Handle login attempt
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Clear the timeout when form is submitted
        if (timeoutId) {
            clearTimeout(timeoutId);
        }

        // Check if user is locked out
        if (lockoutUntil > Date.now()) {
            showLockoutMessage();
            return;
        }

    const password = passwordInput.value;

    if (password === adminPassword) {
        // Successful login - persists until logout or browser close
        localStorage.setItem('adminAuthenticated', 'true');
        localStorage.removeItem('loginAttempts');
        localStorage.removeItem('lockoutUntil');

        overlay.style.display = 'none';
        adminContent.style.display = 'block';
        loginError.style.display = 'none';
        attempts = 0;
    } else {
        // Failed login attempt
        attempts++;
        localStorage.setItem('loginAttempts', attempts.toString());

        if (attempts >= maxAttempts) {
            // Lock out user
            lockoutUntil = Date.now() + lockoutDuration;
            localStorage.setItem('lockoutUntil', lockoutUntil.toString());
            showLockoutMessage();
        } else {
            // Show remaining attempts
            loginError.textContent = `Incorrect password. ${maxAttempts - attempts} attempts remaining.`;
            loginError.style.display = 'block';
        }
        passwordInput.value = '';
    }
    });

    // Handle logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem('adminAuthenticated');
            localStorage.removeItem('loginAttempts');
            localStorage.removeItem('lockoutUntil');
            window.location.reload();
        });
    }

    // Function to start admin lifespan countdown on admin page
    function startAdminLifespanCountdown() {
        const countdownElement = document.getElementById('admin-lifespan-countdown');
        if (!countdownElement) return;

        // Show that admin session is active (no countdown needed)
        countdownElement.textContent = 'Active';
    }

    // Initialize the page
    initializePageState();
};

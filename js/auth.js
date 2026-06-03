/**
 * ============================================================
 * ALGOVISION AUTHENTICATION SYSTEM
 * Handles Login, Signup, Theme Toggle, Password Visibility
 * ============================================================
 */

// Notification System
function showNotification(message, type) {
    var existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    var notification = document.createElement('div');
    notification.className = 'notification notification-' + (type || 'info');
    
    var icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    else if (type === 'error') icon = 'exclamation-circle';
    else if (type === 'warning') icon = 'exclamation-triangle';
    
    notification.innerHTML = '<i class="fas fa-' + icon + '"></i> ' + message;
    document.body.appendChild(notification);

    setTimeout(function() {
        if (notification.parentNode) {
            notification.style.animation = 'notificationSlideOut 0.4s ease forwards';
            setTimeout(function() {
                if (notification.parentNode) notification.remove();
            }, 400);
        }
    }, 3500);
}

// Tab Switching
function switchTab(tabName) {
    var allTabs = document.querySelectorAll('.tab-btn');
    var allForms = document.querySelectorAll('.auth-form');
    
    allTabs.forEach(function(tab) {
        tab.classList.remove('active');
    });
    allForms.forEach(function(form) {
        form.classList.remove('active');
    });
    
    var targetTab = document.getElementById(tabName + 'TabBtn');
    var targetForm = document.getElementById(tabName + 'Form');
    
    if (targetTab) targetTab.classList.add('active');
    if (targetForm) targetForm.classList.add('active');
}

// Theme Management
function applyTheme() {
    var savedTheme = AlgoVisionDB.getTheme();
    document.body.className = savedTheme + '-mode';
    updateThemeToggleUI(savedTheme);
}

function updateThemeToggleUI(theme) {
    var toggleElement = document.getElementById('themeToggle');
    if (toggleElement) {
        if (theme === 'dark') {
            toggleElement.innerHTML = '<i class="fas fa-moon"></i> <span>Dark Mode</span>';
        } else {
            toggleElement.innerHTML = '<i class="fas fa-sun"></i> <span>Light Mode</span>';
        }
    }
}

function toggleTheme() {
    var currentTheme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    var newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.body.className = newTheme + '-mode';
    AlgoVisionDB.saveTheme(newTheme);
    updateThemeToggleUI(newTheme);
    
    // Add ripple effect
    createThemeRipple();
}

function createThemeRipple() {
    var ripple = document.createElement('div');
    ripple.style.cssText = 'position:fixed;top:50%;left:50%;width:10px;height:10px;background:var(--accent-primary);border-radius:50%;transform:translate(-50%,-50%) scale(0);animation:themeRipple 0.7s ease-out;z-index:99999;pointer-events:none;';
    document.body.appendChild(ripple);
    setTimeout(function() {
        if (ripple.parentNode) ripple.remove();
    }, 700);
}

// Add ripple keyframe
(function() {
    var styleEl = document.createElement('style');
    styleEl.textContent = '@keyframes themeRipple{to{transform:translate(-50%,-50%) scale(300);opacity:0;}}';
    document.head.appendChild(styleEl);
})();

// ✅ LOGIN HANDLER
function handleLogin(event) {
    event.preventDefault();
    
    var emailInput = document.getElementById('loginEmail');
    var passwordInput = document.getElementById('loginPassword');
    var rememberCheck = document.getElementById('rememberMe');
    
    if (!emailInput || !passwordInput) {
        showNotification('Form error! Please refresh the page.', 'error');
        return;
    }
    
    var email = emailInput.value.trim();
    var password = passwordInput.value;
    var rememberMe = rememberCheck ? rememberCheck.checked : false;
    
    console.log('🔑 Login attempt:', email);
    
    if (!email || !password) {
        showNotification('Please fill in both email and password fields!', 'error');
        return;
    }
    
    // Find user in database
    var user = AlgoVisionDB.findUserByCredentials(email, password);
    
    if (user) {
        console.log('✅ Login successful:', user.name, '(' + user.role + ')');
        
        // Save session
        AlgoVisionDB.saveSession(user);
        
        // Handle Remember Me
        if (rememberMe) {
            AlgoVisionDB.saveRememberMe(email, password);
        } else {
            AlgoVisionDB.clearRememberMe();
        }
        
        showNotification('Welcome back, ' + user.name + '! 🎉 Redirecting...', 'success');
        
        setTimeout(function() {
            window.location.href = 'dashboard.html';
        }, 1500);
    } else {
        console.log('❌ Login failed');
        
        var existingUser = AlgoVisionDB.findUserByEmail(email);
        if (existingUser) {
            showNotification('❌ Incorrect password! Please try again.', 'error');
        } else {
            showNotification('❌ Account not found! Please Sign Up first.', 'error');
        }
    }
}

// ✅ SIGNUP HANDLER
function handleSignup(event) {
    event.preventDefault();
    
    var nameInput = document.getElementById('signupName');
    var emailInput = document.getElementById('signupEmail');
    var passwordInput = document.getElementById('signupPassword');
    var confirmInput = document.getElementById('signupConfirm');
    var roleSelect = document.getElementById('signupRole');
    var termsCheck = document.getElementById('agreeTerms');
    
    if (!nameInput || !emailInput || !passwordInput || !confirmInput || !roleSelect) {
        showNotification('Form error! Please refresh.', 'error');
        return;
    }
    
    var name = nameInput.value.trim();
    var email = emailInput.value.trim();
    var password = passwordInput.value;
    var confirmPassword = confirmInput.value;
    var role = roleSelect.value;
    var agreedToTerms = termsCheck ? termsCheck.checked : false;
    
    console.log('📝 Signup attempt:', name, email, role);
    
    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showNotification('Please fill in all required fields!', 'error');
        return;
    }
    
    if (name.length < 2) {
        showNotification('Name must be at least 2 characters long!', 'error');
        return;
    }
    
    if (!email.includes('@') || !email.includes('.')) {
        showNotification('Please enter a valid email address!', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match! Please re-enter.', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters!', 'error');
        return;
    }
    
    if (!agreedToTerms) {
        showNotification('Please agree to the Terms & Conditions!', 'error');
        return;
    }
    
    // Check for existing user
    var existingUser = AlgoVisionDB.findUserByEmail(email);
    if (existingUser) {
        showNotification('This email is already registered! Please Sign In instead.', 'error');
        return;
    }
    
    // Create user
    var newUser = AlgoVisionDB.createUser(name, email, password, role);
    
    if (newUser) {
        console.log('✅ Account created:', newUser.email);
        
        showNotification('🎉 Account created successfully! You can now Sign In.', 'success');
        
        // Clear form
        nameInput.value = '';
        emailInput.value = '';
        passwordInput.value = '';
        confirmInput.value = '';
        roleSelect.value = 'student';
        if (termsCheck) termsCheck.checked = false;
        
        // Switch to login tab
        setTimeout(function() {
            switchTab('login');
            var loginEmailInput = document.getElementById('loginEmail');
            if (loginEmailInput) loginEmailInput.value = email;
        }, 2000);
    }
}

// Password Toggle
function setupPasswordToggle(iconId, inputId) {
    var toggleIcon = document.getElementById(iconId);
    var passwordInput = document.getElementById(inputId);
    
    if (toggleIcon && passwordInput) {
        toggleIcon.addEventListener('click', function() {
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.classList.remove('fa-eye');
                this.classList.add('fa-eye-slash');
                this.style.color = 'var(--accent-primary)';
            } else {
                passwordInput.type = 'password';
                this.classList.remove('fa-eye-slash');
                this.classList.add('fa-eye');
                this.style.color = 'var(--text-muted)';
            }
        });
        
        // Hover effect
        toggleIcon.addEventListener('mouseenter', function() {
            this.style.color = 'var(--accent-secondary)';
        });
        toggleIcon.addEventListener('mouseleave', function() {
            if (passwordInput.type === 'text') {
                this.style.color = 'var(--accent-primary)';
            } else {
                this.style.color = 'var(--text-muted)';
            }
        });
    }
}

// Check existing session
function checkExistingSession() {
    var currentSession = AlgoVisionDB.getSession();
    if (currentSession) {
        console.log('👤 Existing session found:', currentSession.name);
        window.location.href = 'dashboard.html';
        return true;
    }
    return false;
}

// Fill remembered credentials
function fillRememberedCredentials() {
    var remembered = AlgoVisionDB.getRememberMe();
    if (remembered.email && remembered.password) {
        var emailInput = document.getElementById('loginEmail');
        var passwordInput = document.getElementById('loginPassword');
        var rememberCheck = document.getElementById('rememberMe');
        
        if (emailInput) emailInput.value = remembered.email;
        if (passwordInput) passwordInput.value = remembered.password;
        if (rememberCheck) rememberCheck.checked = true;
    }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 AlgoVision Auth Page Loaded');
    console.log('🗄️ Database initialized with demo users');
    console.log('📧 Demo accounts: student / teacher / researcher @algovision.com (password: demo123)');
    
    // Apply theme
    applyTheme();
    
    // Check if already logged in
    if (checkExistingSession()) {
        return;
    }
    
    // Fill remembered credentials
    fillRememberedCredentials();
    
    // Theme toggle
    var themeToggleBtn = document.getElementById('themeToggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', toggleTheme);
    }
    
    // Tab buttons
    var loginTabBtn = document.getElementById('loginTabBtn');
    var signupTabBtn = document.getElementById('signupTabBtn');
    
    if (loginTabBtn) {
        loginTabBtn.addEventListener('click', function() {
            switchTab('login');
        });
    }
    
    if (signupTabBtn) {
        signupTabBtn.addEventListener('click', function() {
            switchTab('signup');
        });
    }
    
    // Form submissions
    var loginForm = document.getElementById('loginForm');
    var signupForm = document.getElementById('signupForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
    
    // Password toggles
    setupPasswordToggle('toggleLoginPassword', 'loginPassword');
    setupPasswordToggle('toggleSignupPassword', 'signupPassword');
    setupPasswordToggle('toggleSignupConfirm', 'signupConfirm');
    
    // Demo credentials
    var demoCredentials = document.querySelector('.demo-credentials');
    if (demoCredentials) {
        demoCredentials.addEventListener('click', function() {
            var emailInput = document.getElementById('loginEmail');
            var passwordInput = document.getElementById('loginPassword');
            
            if (emailInput) emailInput.value = 'student@algovision.com';
            if (passwordInput) passwordInput.value = 'demo123';
            
            showNotification('📋 Demo credentials filled! (student/teacher/researcher available)', 'info');
        });
    }
    
    console.log('✅ Auth page ready');
});
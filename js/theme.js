/**
 * ============================================================
 * ALGOVISION THEME MANAGER
 * Handles Dark/Light mode toggle with smooth transitions
 * ============================================================
 */

const ThemeManager = {
    currentTheme: 'dark',

    init: function() {
        this.currentTheme = AlgoVisionDB.getTheme();
        this.applyTheme();
        this.bindToggleButtons();
        console.log('🎨 Theme initialized:', this.currentTheme + ' mode');
    },

    applyTheme: function() {
        document.body.classList.remove('dark-mode', 'light-mode');
        document.body.classList.add(this.currentTheme + '-mode');
        this.updateAllToggleButtons();
    },

    toggle: function() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        AlgoVisionDB.saveTheme(this.currentTheme);
        this.applyTheme();
        this.createRippleEffect();
        console.log('🎨 Theme toggled to:', this.currentTheme + ' mode');
    },

    updateAllToggleButtons: function() {
        // Auth page toggle
        const authToggle = document.getElementById('themeToggle');
        if (authToggle) {
            if (this.currentTheme === 'dark') {
                authToggle.innerHTML = '<i class="fas fa-moon"></i> <span>Dark Mode</span>';
            } else {
                authToggle.innerHTML = '<i class="fas fa-sun"></i> <span>Light Mode</span>';
            }
        }

        // Dashboard page toggle
        const dashboardToggle = document.getElementById('themeToggleBtn');
        const themeText = document.getElementById('themeText');
        if (dashboardToggle) {
            const icon = dashboardToggle.querySelector('i');
            if (icon) {
                icon.className = this.currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
            if (themeText) {
                themeText.textContent = this.currentTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
            }
        }
    },

    bindToggleButtons: function() {
        const self = this;

        // Auth page toggle button
        const authToggleBtn = document.getElementById('themeToggle');
        if (authToggleBtn) {
            authToggleBtn.addEventListener('click', function() {
                self.toggle();
            });
        }

        // Dashboard toggle button
        const dashboardToggleBtn = document.getElementById('themeToggleBtn');
        if (dashboardToggleBtn) {
            dashboardToggleBtn.addEventListener('click', function(e) {
                e.preventDefault();
                self.toggle();
            });
        }
    },

    createRippleEffect: function() {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            width: 10px;
            height: 10px;
            background: var(--accent-primary, #4a8af4);
            border-radius: 50%;
            transform: translate(-50%, -50%) scale(0);
            animation: themeRipple 0.7s ease-out;
            z-index: 99999;
            pointer-events: none;
        `;
        document.body.appendChild(ripple);

        setTimeout(function() {
            if (ripple.parentNode) {
                ripple.remove();
            }
        }, 700);
    }
};

// Add ripple animation styles
(function() {
    const styleElement = document.createElement('style');
    styleElement.textContent = `
        @keyframes themeRipple {
            to {
                transform: translate(-50%, -50%) scale(300);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(styleElement);
})();

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    ThemeManager.init();
});
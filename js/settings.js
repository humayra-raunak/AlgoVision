/**
 * ============================================================
 * ALGOVISION SETTINGS MANAGER
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const session = AlgoVisionDB.getSession();
    if (!session) {
        window.location.href = 'index.html';
        return;
    }

    // Load current settings
    const currentSettings = AlgoVisionDB.getSettings();
    const currentTheme = AlgoVisionDB.getTheme();

    // Populate form
    const speedSlider = document.getElementById('animationSpeed');
    const speedValue = document.getElementById('speedValue');
    const defaultCategory = document.getElementById('defaultCategory');
    const currentThemeDisplay = document.getElementById('currentTheme');

    if (speedSlider) {
        speedSlider.value = currentSettings.animationSpeed || 800;
    }
    if (speedValue) {
        speedValue.textContent = (currentSettings.animationSpeed || 800) + 'ms';
    }
    if (defaultCategory) {
        defaultCategory.value = currentSettings.defaultCategory || 'sorting';
    }
    if (currentThemeDisplay) {
        currentThemeDisplay.textContent = currentTheme === 'dark' ? 'Dark Mode 🌙' : 'Light Mode ☀️';
    }

    // Speed slider update
    if (speedSlider) {
        speedSlider.addEventListener('input', function() {
            if (speedValue) {
                speedValue.textContent = this.value + 'ms';
            }
        });
    }

    // Toggle theme button
    const toggleThemeBtn = document.getElementById('toggleThemeBtn');
    if (toggleThemeBtn) {
        toggleThemeBtn.addEventListener('click', function() {
            ThemeManager.toggle();
            const newTheme = AlgoVisionDB.getTheme();
            if (currentThemeDisplay) {
                currentThemeDisplay.textContent = newTheme === 'dark' ? 'Dark Mode 🌙' : 'Light Mode ☀️';
            }
        });
    }

    // Save settings button
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const settingsMessage = document.getElementById('settingsMessage');

    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', function() {
            const newSettings = {
                animationSpeed: speedSlider ? speedSlider.value : 800,
                defaultCategory: defaultCategory ? defaultCategory.value : 'sorting',
                theme: AlgoVisionDB.getTheme()
            };

            AlgoVisionDB.saveSettings(newSettings);

            if (settingsMessage) {
                settingsMessage.className = 'settings-message success';
                settingsMessage.textContent = '✅ Settings saved successfully!';
                settingsMessage.style.display = 'block';

                setTimeout(function() {
                    settingsMessage.style.display = 'none';
                }, 3000);
            }
        });
    }

    // Clear all data button
    const clearDataBtn = document.getElementById('clearDataBtn');
    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', function() {
            const confirmClear = confirm(
                '⚠️ DANGER ZONE!\n\n' +
                'This will delete ALL your saved visualizations and experiment history.\n\n' +
                'This action CANNOT be undone!\n\n' +
                'Are you sure you want to continue?'
            );

            if (confirmClear) {
                // Clear user-specific data
                const userId = session.id;
                AlgoVisionDB.clearUserHistory(userId);

                // Clear all saved visualizations for this user
                const allSaved = JSON.parse(localStorage.getItem('algoVision_saved') || '[]');
                const filtered = allSaved.filter(function(v) { return v.userId !== userId; });
                localStorage.setItem('algoVision_saved', JSON.stringify(filtered));

                alert('✅ All your data has been cleared successfully!');
                window.location.reload();
            }
        });
    }

    // Back to dashboard
    const backBtn = document.querySelector('.back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'dashboard.html';
        });
    }
});
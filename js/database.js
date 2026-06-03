/**
 * ============================================================
 * ALGOVISION DATABASE SYSTEM
 * Centralized data management using LocalStorage
 * ============================================================
 */

const AlgoVisionDB = (function() {
    
    // Private keys
    const KEYS = {
        USERS: 'algoVision_users',
        SESSION: 'algoVision_session',
        REMEMBER_EMAIL: 'algoVision_remember_email',
        REMEMBER_PASSWORD: 'algoVision_remember_password',
        THEME: 'algoVision_theme',
        SETTINGS: 'algoVision_settings',
        SAVED: 'algoVision_saved',
        HISTORY_PREFIX: 'algoVision_history_'
    };

    // Initialize database with demo data
    function initialize() {
        if (!localStorage.getItem(KEYS.USERS)) {
            const demoUsers = [
                {
                    id: 1001,
                    name: 'Student User',
                    email: 'student@algovision.com',
                    password: 'demo123',
                    role: 'student',
                    avatar: '🎓',
                    createdAt: new Date().toISOString(),
                    lastLogin: null
                },
                {
                    id: 1002,
                    name: 'Teacher User',
                    email: 'teacher@algovision.com',
                    password: 'demo123',
                    role: 'teacher',
                    avatar: '👨‍🏫',
                    createdAt: new Date().toISOString(),
                    lastLogin: null
                },
                {
                    id: 1003,
                    name: 'Researcher User',
                    email: 'researcher@algovision.com',
                    password: 'demo123',
                    role: 'researcher',
                    avatar: '🔬',
                    createdAt: new Date().toISOString(),
                    lastLogin: null
                },
                {
                    id: 1004,
                    name: 'Admin User',
                    email: 'admin@algovision.com',
                    password: 'admin123',
                    role: 'admin',
                    avatar: '👑',
                    createdAt: new Date().toISOString(),
                    lastLogin: null
                }
            ];
            localStorage.setItem(KEYS.USERS, JSON.stringify(demoUsers));
            console.log('✅ Database initialized with 4 demo users');
        }

        if (!localStorage.getItem(KEYS.SAVED)) {
            localStorage.setItem(KEYS.SAVED, JSON.stringify([]));
        }

        console.log('🗄️ AlgoVision Database Ready');
        console.log('👥 Total Users:', getUsers().length);
        console.log('📧 Demo: student@algovision.com / demo123');
    }

    // User Management
    function getUsers() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.USERS)) || [];
        } catch (e) {
            console.error('Error reading users:', e);
            return [];
        }
    }

    function saveUsers(users) {
        try {
            localStorage.setItem(KEYS.USERS, JSON.stringify(users));
            return true;
        } catch (e) {
            console.error('Error saving users:', e);
            return false;
        }
    }

    function findUserByEmail(email) {
        const users = getUsers();
        return users.find(function(u) {
            return u.email.toLowerCase() === email.toLowerCase();
        }) || null;
    }

    function findUserByCredentials(email, password) {
        const users = getUsers();
        return users.find(function(u) {
            return u.email.toLowerCase() === email.toLowerCase() && u.password === password;
        }) || null;
    }

    function createUser(name, email, password, role) {
        const users = getUsers();
        
        const newUser = {
            id: Date.now(),
            name: name,
            email: email.toLowerCase(),
            password: password,
            role: role,
            avatar: role === 'student' ? '🎓' : role === 'teacher' ? '👨‍🏫' : role === 'researcher' ? '🔬' : '👤',
            createdAt: new Date().toISOString(),
            lastLogin: null
        };
        
        users.push(newUser);
        saveUsers(users);
        console.log('✅ New user created:', newUser.email, '(' + newUser.role + ')');
        return newUser;
    }

    function updateUserLastLogin(userId) {
        const users = getUsers();
        const index = users.findIndex(function(u) { return u.id === userId; });
        if (index !== -1) {
            users[index].lastLogin = new Date().toISOString();
            saveUsers(users);
        }
    }

    // Session Management
    function saveSession(user) {
        const session = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar || '👤',
            loginTime: new Date().toISOString()
        };
        localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
        updateUserLastLogin(user.id);
        return session;
    }

    function getSession() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.SESSION)) || null;
        } catch (e) {
            return null;
        }
    }

    function clearSession() {
        localStorage.removeItem(KEYS.SESSION);
    }

    function isLoggedIn() {
        return getSession() !== null;
    }

    // Remember Me
    function saveRememberMe(email, password) {
        localStorage.setItem(KEYS.REMEMBER_EMAIL, email);
        localStorage.setItem(KEYS.REMEMBER_PASSWORD, password);
    }

    function getRememberMe() {
        return {
            email: localStorage.getItem(KEYS.REMEMBER_EMAIL) || '',
            password: localStorage.getItem(KEYS.REMEMBER_PASSWORD) || ''
        };
    }

    function clearRememberMe() {
        localStorage.removeItem(KEYS.REMEMBER_EMAIL);
        localStorage.removeItem(KEYS.REMEMBER_PASSWORD);
    }

    // Theme Management
    function saveTheme(theme) {
        localStorage.setItem(KEYS.THEME, theme);
    }

    function getTheme() {
        return localStorage.getItem(KEYS.THEME) || 'dark';
    }

    // Settings
    function saveSettings(settings) {
        localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    }

    function getSettings() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.SETTINGS)) || {};
        } catch (e) {
            return {};
        }
    }

    // Saved Visualizations
    function saveVisualization(userId, vizData) {
        const allSaved = getAllSaved();
        vizData.id = Date.now();
        vizData.userId = userId;
        vizData.savedAt = new Date().toISOString();
        allSaved.push(vizData);
        localStorage.setItem(KEYS.SAVED, JSON.stringify(allSaved));
        return vizData;
    }

    function getAllSaved() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.SAVED)) || [];
        } catch (e) {
            return [];
        }
    }

    function getUserVisualizations(userId) {
        const allSaved = getAllSaved();
        return allSaved.filter(function(v) { return v.userId === userId; });
    }

    function deleteVisualization(vizId) {
        let allSaved = getAllSaved();
        allSaved = allSaved.filter(function(v) { return v.id !== vizId; });
        localStorage.setItem(KEYS.SAVED, JSON.stringify(allSaved));
    }

    // History Management (Per User)
    function getHistoryKey(userId) {
        return KEYS.HISTORY_PREFIX + userId;
    }

    function addHistory(userId, data) {
        const key = getHistoryKey(userId);
        const history = getUserHistory(userId);
        data.id = Date.now();
        data.userId = userId;
        data.date = new Date().toISOString();
        history.push(data);
        localStorage.setItem(key, JSON.stringify(history));
        return data;
    }

    function getUserHistory(userId) {
        const key = getHistoryKey(userId);
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (e) {
            return [];
        }
    }

    function updateHistoryItem(userId, itemId, updates) {
        const key = getHistoryKey(userId);
        const history = getUserHistory(userId);
        const index = history.findIndex(function(h) { return h.id === itemId; });
        if (index !== -1) {
            history[index] = Object.assign({}, history[index], updates);
            localStorage.setItem(key, JSON.stringify(history));
            return true;
        }
        return false;
    }

    function deleteHistoryItem(userId, itemId) {
        const key = getHistoryKey(userId);
        let history = getUserHistory(userId);
        history = history.filter(function(h) { return h.id !== itemId; });
        localStorage.setItem(key, JSON.stringify(history));
    }

    function clearUserHistory(userId) {
        const key = getHistoryKey(userId);
        localStorage.setItem(key, JSON.stringify([]));
    }

    // Database Status
    function getDatabaseStatus() {
        const users = getUsers();
        const saved = getAllSaved();
        const totalSize = new Blob([JSON.stringify(localStorage)]).size;
        
        return {
            totalUsers: users.length,
            totalSaved: saved.length,
            storageUsed: (totalSize / 1024).toFixed(2) + ' KB',
            type: 'LocalStorage',
            isHealthy: true
        };
    }

    // Initialize
    initialize();

    // Public API
    return {
        // Users
        getUsers: getUsers,
        findUserByEmail: findUserByEmail,
        findUserByCredentials: findUserByCredentials,
        createUser: createUser,
        
        // Session
        saveSession: saveSession,
        getSession: getSession,
        clearSession: clearSession,
        isLoggedIn: isLoggedIn,
        
        // Remember Me
        saveRememberMe: saveRememberMe,
        getRememberMe: getRememberMe,
        clearRememberMe: clearRememberMe,
        
        // Theme
        saveTheme: saveTheme,
        getTheme: getTheme,
        
        // Settings
        saveSettings: saveSettings,
        getSettings: getSettings,
        
        // Visualizations
        saveVisualization: saveVisualization,
        getUserVisualizations: getUserVisualizations,
        deleteVisualization: deleteVisualization,
        
        // History
        addHistory: addHistory,
        getUserHistory: getUserHistory,
        updateHistoryItem: updateHistoryItem,
        deleteHistoryItem: deleteHistoryItem,
        clearUserHistory: clearUserHistory,
        
        // Status
        getDatabaseStatus: getDatabaseStatus
    };

})();
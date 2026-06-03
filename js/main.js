/**
 * ============================================================
 * ALGOVISION MAIN APPLICATION CONTROLLER
 * Complete dashboard logic for Student, Teacher, Researcher
 * All 5 tabs: Sorting | Searching | Graph | Compare | History
 * ============================================================
 */

class AlgoVision {
    constructor() {
        this.currentVizMode = 'chart';
        this.theoryData = null;

        this.session = AlgoVisionDB.getSession();
        
        if (!this.session) {
            window.location.href = 'index.html';
            return;
        }
        
        this.user = this.session;
        this.currentCategory = 'sorting';
        this.currentAlgorithm = 'bubble';
        this.steps = [];
        this.currentStepIndex = -1;
        this.isPlaying = false;
        this.animationTimer = null;
        this.animationSpeed = 800;
        
        this.complexityAnalyzer = new AlgorithmComplexity();
        this.visualizer = new Visualizer();
        
        this.teacherSteps = [];
        this.researcherSteps = [];
        this.experimentData = null;
        
        console.log('========================================');
        console.log('🚀 AlgoVision Dashboard Initialized');
        console.log('👤 User:', this.user.name);
        console.log('🎭 Role:', this.user.role);
        console.log('========================================');
        
        this.initialize();
    }

    initialize() {
        this.updateUserHeader();
        this.loadUserSettings();
        this.bindGlobalEvents();
        this.loadCategory('sorting');
        this.updateDatabaseStatus();
        this.applyStoredTheme();
    }
    
    applyStoredTheme() {
        const theme = AlgoVisionDB.getTheme();
        document.body.className = theme + '-mode';
    }

    updateUserHeader() {
        const userNameEl = document.getElementById('userName');
        const userRoleEl = document.getElementById('userRole');
        const userEmailEl = document.getElementById('dropdownEmail');
        const roleTitleEl = document.getElementById('roleTitle');
        
        if (userNameEl) userNameEl.textContent = this.user.name;
        if (userRoleEl) {
            userRoleEl.textContent = this.user.role;
            userRoleEl.className = 'role-badge role-' + this.user.role;
        }
        if (userEmailEl) userEmailEl.textContent = this.user.email;
        if (roleTitleEl) {
            const roleDisplay = this.user.role.charAt(0).toUpperCase() + this.user.role.slice(1);
            roleTitleEl.textContent = roleDisplay + ' Dashboard';
        }
    }

    loadTheoryTab(panel) {
    const self = this;
    const algorithm = this.currentAlgorithm || 'bubble';
    const category = this.currentCategory || 'sorting';
    
    let algorithmsList = [];
    if (category === 'sorting') {
        algorithmsList = ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap', 'radix', 'counting', 'cocktail', 'shell', 'comb'];
    } else if (category === 'searching') {
        algorithmsList = ['linear', 'binary', 'jump', 'exponential', 'ternary'];
    } else if (category === 'graph') {
        algorithmsList = ['bfs', 'dfs', 'dijkstra', 'bellmanFord', 'floydWarshall', 'prim', 'kruskal'];
    }
    
    let selectHtml = '<div class="row"><div class="input-group"><label><i class="fas fa-book"></i> Select Algorithm for Theory</label><select id="theoryAlgoSelect">';
    algorithmsList.forEach(function(algo) {
        selectHtml += `<option value="${algo}" ${algo === algorithm ? 'selected' : ''}>${algo.charAt(0).toUpperCase() + algo.slice(1)}</option>`;
    });
    selectHtml += '</select></div></div>';
    
    panel.innerHTML = selectHtml + '<div id="theoryContent"></div>';
    
    this.loadTheoryContent(algorithm);
    
    document.getElementById('theoryAlgoSelect').addEventListener('change', function(e) {
        self.currentAlgorithm = e.target.value;
        self.loadTheoryContent(e.target.value);
    });
}

loadTheoryContent(algorithm) {
    const complexity = new AlgorithmComplexity();
    const info = complexity.getFullInfo(algorithm);
    const theoryContent = document.getElementById('theoryContent');
    
    if (!info) {
        theoryContent.innerHTML = '<p>Theory information not available for this algorithm.</p>';
        return;
    }
    
    const complexityColor = info.time === 'O(n log n)' ? '#20c997' : (info.time.includes('n²') ? '#ffc107' : '#4a8af4');
    
    theoryContent.innerHTML = `
        <div class="theory-container">
            <div class="theory-header">
                <i class="fas fa-book-open"></i>
                <h3>${algorithm.charAt(0).toUpperCase() + algorithm.slice(1)} - Theory & Analysis</h3>
            </div>
            <div class="theory-content">
                <div class="theory-section">
                    <h4><i class="fas fa-info-circle"></i> Description</h4>
                    <p>${info.description}</p>
                </div>
                <div class="theory-section">
                    <h4><i class="fas fa-chart-line"></i> Complexity Overview</h4>
                    <div class="complexity-detail">
                        <p><strong>⏱️ Time Complexity:</strong> <span style="color: ${complexityColor};">${info.time}</span></p>
                        <p><strong>💾 Space Complexity:</strong> <span style="color: #20c997;">${info.space}</span></p>
                        <p><strong>✅ Best Case:</strong> ${info.best}</p>
                        <p><strong>❌ Worst Case:</strong> ${info.worst}</p>
                        <p><strong>🔄 Stable:</strong> ${info.stable ? 'Yes' : 'No'}</p>
                        <p><strong>📦 In-Place:</strong> ${info.inPlace ? 'Yes' : 'No'}</p>
                    </div>
                </div>
                <div class="theory-section">
                    <h4><i class="fas fa-lightbulb"></i> When to Use</h4>
                    <p>${this.getWhenToUse(algorithm)}</p>
                </div>
                <div class="theory-section">
                    <h4><i class="fas fa-chart-bar"></i> Performance Analysis</h4>
                    <p>${this.getPerformanceAnalysis(algorithm, info)}</p>
                </div>
            </div>
        </div>
    `;
}

getWhenToUse(algorithm) {
    const useCases = {
        'bubble': 'Use for small datasets or educational purposes. Not recommended for production.',
        'selection': 'Good for small datasets when memory writes are expensive.',
        'insertion': 'Excellent for small or nearly sorted datasets.',
        'merge': 'Ideal for large datasets, linked lists, and external sorting.',
        'quick': 'Best for large datasets in average case, widely used in practice.',
        'heap': 'Good when guaranteed O(n log n) performance is needed with limited memory.',
        'radix': 'Best for sorting integers or strings with fixed length.',
        'counting': 'Excellent when range of input values is small.',
        'linear': 'Simple, works on unsorted data, but slow for large datasets.',
        'binary': 'Fastest for searching sorted arrays.',
        'bfs': 'Best for finding shortest path in unweighted graphs.',
        'dfs': 'Good for exploring all nodes, solving puzzles, topological sorting.'
    };
    return useCases[algorithm] || 'This algorithm has various applications depending on the specific use case.';
}

getPerformanceAnalysis(algorithm, info) {
    return `
        <div style="background: var(--bg-input); padding: 15px; border-radius: 8px;">
            <p><strong>📊 ${algorithm.charAt(0).toUpperCase() + algorithm.slice(1)} Performance:</strong></p>
            <ul style="margin-left: 20px; margin-top: 10px;">
                <li>Time Complexity: ${info.time} - ${info.time === 'O(n log n)' ? 'Very efficient for large datasets' : (info.time.includes('n²') ? 'May be slow for large datasets' : 'Very efficient')}</li>
                <li>Space Complexity: ${info.space} - ${info.space === 'O(1)' ? 'Uses constant extra space' : (info.space === 'O(n)' ? 'Requires additional space proportional to input size' : 'Uses significant extra space')}</li>
                <li>Best Case: ${info.best} - ${info.best === 'O(n)' ? 'Performs very well on already sorted data' : 'Performance is consistent'}</li>
                <li>Worst Case: ${info.worst} - ${info.worst.includes('n²') ? 'Performance degrades significantly with reverse sorted data' : 'Performance remains good even in worst case'}</li>
            </ul>
        </div>
    `;
}

    loadUserSettings() {
        const settings = AlgoVisionDB.getSettings();
        if (settings && settings.animationSpeed) {
            this.animationSpeed = parseInt(settings.animationSpeed);
        }
        if (settings && settings.defaultCategory) {
            this.currentCategory = settings.defaultCategory;
        }
    }

    updateDatabaseStatus() {
        const dbStatusEl = document.getElementById('dbStatus');
        if (dbStatusEl) {
            const status = AlgoVisionDB.getDatabaseStatus();
            dbStatusEl.textContent = 'DB: ' + status.type + ' | Users: ' + status.totalUsers + ' | Saved: ' + status.totalSaved;
            dbStatusEl.style.color = '#20c997';
            dbStatusEl.style.fontWeight = '600';
        }
    }

    bindGlobalEvents() {
        const self = this;
        
        document.querySelectorAll('.category-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                const category = e.currentTarget.dataset.category;
                self.switchCategory(category);
                console.log('📂 Tab switched to:', category);
            });
        });

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                self.handleLogout();
            });
        }

        const switchAccountBtn = document.getElementById('switchAccountBtn');
        if (switchAccountBtn) {
            switchAccountBtn.addEventListener('click', function(e) {
                e.preventDefault();
                self.openSwitchAccountModal();
            });
        }

        const confirmSwitchBtn = document.getElementById('confirmSwitchBtn');
        if (confirmSwitchBtn) {
            confirmSwitchBtn.addEventListener('click', function() {
                self.handleAccountSwitch();
            });
        }

        const closeSwitchModalBtn = document.getElementById('closeSwitchModalBtn');
        if (closeSwitchModalBtn) {
            closeSwitchModalBtn.addEventListener('click', function() {
                document.getElementById('switchAccountModal').classList.remove('active');
            });
        }

        const savedBtn = document.getElementById('savedVisualizationsBtn');
        if (savedBtn) {
            savedBtn.addEventListener('click', function(e) {
                e.preventDefault();
                self.openSavedModal();
            });
        }

        const closeSavedModalBtn = document.getElementById('closeSavedModalBtn');
        if (closeSavedModalBtn) {
            closeSavedModalBtn.addEventListener('click', function() {
                document.getElementById('savedModal').classList.remove('active');
            });
        }

        const saveVizBtn = document.getElementById('saveVisualizationBtn');
        if (saveVizBtn) {
            saveVizBtn.addEventListener('click', function() {
                self.saveCurrentVisualization();
            });
        }

        document.querySelectorAll('.modal').forEach(function(modal) {
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });

        document.addEventListener('input', function(e) {
            if (e.target.id === 'speedSlider') {
                self.animationSpeed = parseInt(e.target.value);
                const speedLabel = document.getElementById('speedValue');
                if (speedLabel) {
                    if (self.animationSpeed < 400) {
                        speedLabel.textContent = 'Fast';
                    } else if (self.animationSpeed < 1000) {
                        speedLabel.textContent = 'Medium';
                    } else {
                        speedLabel.textContent = 'Slow';
                    }
                }
            }
        });

        const aboutLink = document.getElementById('aboutLink');
        const helpLink = document.getElementById('helpLink');
        
        if (aboutLink) {
            aboutLink.addEventListener('click', function(e) {
                e.preventDefault();
                self.showAboutDialog();
            });
        }
        if (helpLink) {
            helpLink.addEventListener('click', function(e) {
                e.preventDefault();
                self.showHelpDialog();
            });
        }

        // Complexity Tab Switching
        document.querySelectorAll('.complexity-tab-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                const tabName = e.currentTarget.dataset.tab;
                
                // Remove active from all tabs
                document.querySelectorAll('.complexity-tab-btn').forEach(function(b) {
                    b.classList.remove('active');
                });
                document.querySelectorAll('.complexity-tab-content').forEach(function(c) {
                    c.classList.remove('active');
                });
                
                // Add active to clicked tab
                e.currentTarget.classList.add('active');
                const tabContent = document.getElementById(tabName);
                if (tabContent) {
                    tabContent.classList.add('active');
                }
                
                console.log('🔍 Complexity tab switched to:', tabName);
            });
        });
    }

    handleLogout() {
        const message = 'Are you sure you want to logout from ' + this.user.name + '?';
        if (confirm(message)) {
            console.log('👋 User logged out:', this.user.name);
            AlgoVisionDB.clearSession();
            AlgoVisionDB.clearRememberMe();
            window.location.href = 'index.html';
        }
    }

    openSwitchAccountModal() {
        const modal = document.getElementById('switchAccountModal');
        if (modal) {
            modal.classList.add('active');
            document.getElementById('switchEmail').value = '';
            document.getElementById('switchPassword').value = '';
            document.getElementById('switchMessage').innerHTML = '';
        }
    }

    handleAccountSwitch() {
        const emailInput = document.getElementById('switchEmail');
        const passwordInput = document.getElementById('switchPassword');
        const messageEl = document.getElementById('switchMessage');
        
        if (!emailInput || !passwordInput) return;
        
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        
        if (!email || !password) {
            if (messageEl) {
                messageEl.innerHTML = '<span style="color: var(--danger);">⚠️ Please fill in all fields!</span>';
            }
            return;
        }
        
        const user = AlgoVisionDB.findUserByCredentials(email, password);
        
        if (user) {
            AlgoVisionDB.saveSession(user);
            AlgoVisionDB.saveRememberMe(email, password);
            
            if (messageEl) {
                messageEl.innerHTML = '<span style="color: var(--success);">✅ Switched to ' + user.name + ' (' + user.role + ')! Refreshing...</span>';
            }
            
            console.log('🔄 Account switched to:', user.name, user.role);
            
            setTimeout(function() {
                window.location.reload();
            }, 800);
        } else {
            if (messageEl) {
                messageEl.innerHTML = '<span style="color: var(--danger);">❌ Invalid email or password!</span>';
            }
            console.log('❌ Account switch failed - invalid credentials');
        }
    }

    switchCategory(category) {
        // Redirect to theory.html for Theory tab
        if (category === 'theory') {
            window.location.href = 'theory.html';
            return;
        }
        
        this.currentCategory = category;
        
        document.querySelectorAll('.category-btn').forEach(function(btn) {
            btn.classList.remove('active');
            if (btn.dataset.category === category) {
                btn.classList.add('active');
            }
        });
        
        this.loadCategory(category);
    }

    loadCategory(category) {
        const controlPanel = document.getElementById('controlPanel');
        if (!controlPanel) return;
        
        const complexityPanel = document.getElementById('complexityPanel');
        
        if (category === 'history') {
            if (complexityPanel) complexityPanel.style.display = 'none';
            this.loadHistoryTab(controlPanel);
            return;
        }
        
        if (category === 'compare') {
            if (complexityPanel) complexityPanel.style.display = 'none';
            this.loadCompareTab(controlPanel);
            return;
        }
        
        if (complexityPanel) complexityPanel.style.display = 'block';
        
        const userRole = this.user.role;
        
        if (userRole === 'student' || userRole === 'admin') {
            this.loadStudentView(category, controlPanel);
        } else if (userRole === 'teacher') {
            this.loadTeacherView(category, controlPanel);
        } else if (userRole === 'researcher') {
            this.loadResearcherView(category, controlPanel);
        } else {
            this.loadStudentView(category, controlPanel);
        }
    }

    loadHistoryTab(panel) {
        panel.innerHTML = '';
        const history = AlgoVisionDB.getUserHistory(this.user.id);
        
        if (history.length === 0) {
            panel.innerHTML = `
                <div style="text-align: center; padding: 50px 20px; color: var(--text-muted);">
                    <i class="fas fa-history" style="font-size: 5rem; display: block; margin-bottom: 20px; opacity: 0.4;"></i>
                    <p style="font-size: 1.3rem; font-weight: 600; margin-bottom: 8px;">No History Yet</p>
                    <p style="font-size: 1rem;">Run algorithms from other tabs to see your activity here</p>
                </div>
            `;
        } else {
            let htmlContent = '';
            
            htmlContent += `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid var(--border-color);">
                    <span style="color: var(--text-muted); font-weight: 600;">
                        📊 <strong>${history.length}</strong> entries for <strong>${this.user.name}</strong>
                    </span>
                    <button class="btn btn-danger" id="clearAllBtn" style="padding: 8px 18px; font-size: 0.85rem;">
                        <i class="fas fa-trash"></i> Clear All History
                    </button>
                </div>
                <div style="max-height: 55vh; overflow-y: auto; padding-right: 5px;">
            `;
            
            const sortedHistory = history.slice().reverse();
            
            sortedHistory.forEach(function(item, index) {
                const dateObj = new Date(item.date);
                const formattedDate = dateObj.toLocaleDateString('en-US', {
                    year: 'numeric', month: 'short', day: 'numeric'
                });
                const formattedTime = dateObj.toLocaleTimeString('en-US', {
                    hour: '2-digit', minute: '2-digit'
                });
                
                const categoryEmoji = item.category === 'sorting' ? '🔢' : 
                                     item.category === 'searching' ? '🔍' : 
                                     item.category === 'graph' ? '🕸️' : '📊';
                
                htmlContent += `
                    <div class="saved-item" style="margin-bottom: 8px;">
                        <div style="flex: 1;">
                            <h4 style="color: var(--text-primary); margin-bottom: 4px; font-size: 0.95rem;">
                                ${categoryEmoji} ${item.name || 'Unknown'}
                                <span style="font-size: 0.7rem; color: var(--text-muted); margin-left: 8px;">
                                    (${item.category || 'N/A'})
                                </span>
                            </h4>
                            <p style="color: var(--text-secondary); font-size: 0.8rem; margin: 2px 0;">
                                📅 ${formattedDate} at ${formattedTime}
                                ${item.executionTime ? ' | ⏱️ ' + item.executionTime + 'ms' : ''}
                                ${item.inputSize ? ' | 📊 ' + item.inputSize + ' elements' : ''}
                                ${item.winner ? ' | 🏆 Winner: ' + item.winner : ''}
                            </p>
                        </div>
                        <div style="display: flex; gap: 8px; margin-left: 15px;">
                            <button onclick="window.app.editHistoryItem('${item.id}')" 
                                style="background: var(--warning); color: #000; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-size: 0.85rem;"
                                title="Edit Name">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button onclick="window.app.deleteHistoryItem('${item.id}')" 
                                style="background: var(--danger); color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-size: 0.85rem;"
                                title="Delete Entry">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
            });
            
            htmlContent += '</div>';
            panel.innerHTML = htmlContent;
            
            const self = this;
            setTimeout(function() {
                const clearBtn = document.getElementById('clearAllBtn');
                if (clearBtn) {
                    clearBtn.addEventListener('click', function() {
                        if (confirm('⚠️ Delete ALL history for ' + self.user.name + '?\n\nThis action cannot be undone!')) {
                            AlgoVisionDB.clearUserHistory(self.user.id);
                            self.loadHistoryTab(panel);
                        }
                    });
                }
            }, 150);
        }
        
        const vizArea = document.getElementById('visualizationArea');
        if (vizArea) {
            vizArea.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; color: var(--text-muted);">
                    <i class="fas fa-history" style="font-size: 6rem; display: block; margin-bottom: 20px; opacity: 0.2;"></i>
                    <p style="font-size: 1.2rem;">Select an algorithm category to visualize</p>
                </div>
            `;
        }
        
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay) {
            messageDisplay.textContent = '📚 Viewing activity history for ' + this.user.name;
        }
    }

    loadCompareTab(panel) {
        const self = this;
        
        panel.innerHTML = `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-balance-scale"></i> Algorithm 1</label>
                    <select id="cmpAlgo1">
                        <option value="bubble">Bubble Sort</option>
                        <option value="selection">Selection Sort</option>
                        <option value="insertion">Insertion Sort</option>
                        <option value="merge" selected>Merge Sort</option>
                        <option value="quick">Quick Sort</option>
                        <option value="heap">Heap Sort</option>
                        <option value="radix">Radix Sort</option>
                        <option value="counting">Counting Sort</option>
                    </select>
                </div>
                <div class="input-group">
                    <label><i class="fas fa-balance-scale"></i> Algorithm 2</label>
                    <select id="cmpAlgo2">
                        <option value="bubble">Bubble Sort</option>
                        <option value="selection">Selection Sort</option>
                        <option value="insertion">Insertion Sort</option>
                        <option value="merge">Merge Sort</option>
                        <option value="quick" selected>Quick Sort</option>
                        <option value="heap">Heap Sort</option>
                        <option value="radix">Radix Sort</option>
                        <option value="counting">Counting Sort</option>
                    </select>
                </div>
                <div class="input-group">
                    <label><i class="fas fa-sliders-h"></i> Input Size</label>
                    <input type="number" id="cmpSize" value="500" min="100" max="5000" step="100">
                </div>
                <button class="btn btn-primary" id="cmpBtn">
                    <i class="fas fa-play"></i> Run Comparison
                </button>
            </div>
            <div id="cmpResult" style="margin-top: 24px;"></div>
        `;
        
        document.getElementById('cmpBtn').addEventListener('click', function() {
            const algo1 = document.getElementById('cmpAlgo1').value;
            const algo2 = document.getElementById('cmpAlgo2').value;
            const size = parseInt(document.getElementById('cmpSize').value) || 500;
            
            const testArray = Array.from({ length: size }, function() {
                return Math.floor(Math.random() * 10000);
            });
            
            const sorter = new SortingAlgorithms();
            const complexityCalculator = new AlgorithmComplexity();
            
            const startTime1 = performance.now();
            const steps1 = sorter.generateSteps(algo1, testArray.slice());
            const time1 = (performance.now() - startTime1).toFixed(2);
            
            const startTime2 = performance.now();
            const steps2 = sorter.generateSteps(algo2, testArray.slice());
            const time2 = (performance.now() - startTime2).toFixed(2);
            
            const complexity1 = complexityCalculator.getComplexity(algo1);
            const complexity2 = complexityCalculator.getComplexity(algo2);
            
            const timeWinner = parseFloat(time1) < parseFloat(time2) ? algo1 : algo2;
            const stepsWinner = steps1.length < steps2.length ? algo1 : algo2;
            
            const resultHTML = `
                <table class="comparison-table">
                    <thead>
                        <tr>
                            <th>Metric</th>
                            <th>${algo1.charAt(0).toUpperCase() + algo1.slice(1)}</th>
                            <th>${algo2.charAt(0).toUpperCase() + algo2.slice(1)}</th>
                            <th>Winner</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>⏱️ Execution Time</strong></td>
                            <td>${time1} ms</td>
                            <td>${time2} ms</td>
                            <td><span class="winner-badge">🏆 ${timeWinner}</span></td>
                        </tr>
                        <tr>
                            <td><strong>🔢 Total Steps</strong></td>
                            <td>${steps1.length}</td>
                            <td>${steps2.length}</td>
                            <td><span class="winner-badge">🏆 ${stepsWinner}</span></td>
                        </tr>
                        <tr>
                            <td><strong>⏱️ Time Complexity</strong></td>
                            <td>${complexity1.time}</td>
                            <td>${complexity2.time}</td>
                            <td>${complexity1.time === complexity2.time ? '<span class="winner-badge tie">🤝 Tie</span>' : '-'}</td>
                        </tr>
                        <tr>
                            <td><strong>💾 Space Complexity</strong></td>
                            <td>${complexity1.space}</td>
                            <td>${complexity2.space}</td>
                            <td>${complexity1.space === complexity2.space ? '<span class="winner-badge tie">🤝 Tie</span>' : '-'}</td>
                        </tr>
                    </tbody>
                </table>
            `;
            
            document.getElementById('cmpResult').innerHTML = resultHTML;
            self.addToHistory(algo1 + ' vs ' + algo2 + ' (n=' + size + ')', testArray);
        });
        
        const vizArea = document.getElementById('visualizationArea');
        if (vizArea) {
            vizArea.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; color: var(--text-muted);">
                    <i class="fas fa-balance-scale" style="font-size: 6rem; display: block; margin-bottom: 20px; opacity: 0.2;"></i>
                    <p style="font-size: 1.2rem;">Select two algorithms and click Compare</p>
                </div>
            `;
        }
        
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay) {
            messageDisplay.textContent = '⚖️ Compare two algorithms side by side';
        }
    }

    loadStudentView(category, controlPanel) {
        controlPanel.innerHTML = '';
        
        if (category === 'sorting') {
            controlPanel.innerHTML = this.buildStudentSortingHTML();
            this.visualizer.renderSortingBars([45, 20, 65, 30, 80, 15, 50]);
            this.setupStudentSortingEvents();
            this.updateLegendDisplay('sorting');
        } else if (category === 'searching') {
            controlPanel.innerHTML = this.buildStudentSearchingHTML();
            this.visualizer.renderSortingBars([10, 20, 30, 40, 50, 60, 70, 80, 90]);
            this.setupStudentSearchingEvents();
            this.updateLegendDisplay('searching');
        } else if (category === 'graph') {
            controlPanel.innerHTML = this.buildStudentGraphHTML();
            const graphViz = new GraphVisualizer();
            graphViz.renderDefaultGraph();
            this.setupStudentGraphEvents();
            this.updateLegendDisplay('graph');
        }
        
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay) {
            messageDisplay.textContent = '🎓 Select an algorithm from the dropdown and click Run & Visualize';
        }
    }

        loadTheoryTab(category, algorithm) {
        const panel = document.getElementById('controlPanel');
        const theoryData = this.getTheoryData(algorithm);
        
        panel.innerHTML = `
            <div class="theory-container">
                <div class="theory-header">
                    <i class="fas fa-book-open"></i>
                    <h3>${theoryData.name} - Theory & Analysis</h3>
                </div>
                <div class="theory-content">
                    <div class="theory-section">
                        <h4><i class="fas fa-info-circle"></i> Description</h4>
                        <p>${theoryData.description}</p>
                    </div>
                    <div class="theory-section">
                        <h4><i class="fas fa-chart-line"></i> How It Works</h4>
                        <p>${theoryData.howItWorks}</p>
                    </div>
                    <div class="theory-section">
                        <h4><i class="fas fa-code"></i> Pseudocode</h4>
                        <pre style="background: var(--bg-input); padding: 15px; border-radius: 8px; overflow-x: auto; font-family: monospace;">${theoryData.pseudocode}</pre>
                    </div>
                    <div class="theory-section">
                        <h4><i class="fas fa-chart-bar"></i> Complexity Analysis</h4>
                        <div class="complexity-detail">
                            <p><strong>Time Complexity:</strong> ${theoryData.timeComplexity}</p>
                            <p><strong>Space Complexity:</strong> ${theoryData.spaceComplexity}</p>
                            <p><strong>Best Case:</strong> ${theoryData.bestCase}</p>
                            <p><strong>Worst Case:</strong> ${theoryData.worstCase}</p>
                            <p><strong>Stable:</strong> ${theoryData.stable ? 'Yes' : 'No'}</p>
                            <p><strong>In-Place:</strong> ${theoryData.inPlace ? 'Yes' : 'No'}</p>
                        </div>
                    </div>
                    <div class="theory-section">
                        <h4><i class="fas fa-lightbulb"></i> When to Use</h4>
                        <p>${theoryData.whenToUse}</p>
                    </div>
                </div>
            </div>
        `;
    }
    
    getTheoryData(algorithm) {
        const theories = {
            'bubble': {
                name: 'Bubble Sort',
                description: 'Bubble Sort is a simple sorting algorithm that repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted.',
                howItWorks: '1. Compare adjacent elements\n2. If the first is greater than the second, swap them\n3. Repeat for each pair of adjacent elements\n4. After each pass, the largest element "bubbles up" to its correct position\n5. Repeat until no swaps are needed',
                pseudocode: `procedure bubbleSort(arr)
    n = length(arr)
    for i = 0 to n-1
        for j = 0 to n-i-2
            if arr[j] > arr[j+1]
                swap(arr[j], arr[j+1])
            end if
        end for
    end for
end procedure`,
                timeComplexity: 'O(n²) average and worst case, O(n) best case',
                spaceComplexity: 'O(1) - sorts in-place',
                bestCase: 'Already sorted array - O(n)',
                worstCase: 'Reverse sorted array - O(n²)',
                stable: true,
                inPlace: true,
                whenToUse: 'Small datasets, nearly sorted data, or when simplicity is preferred over efficiency'
            },
            'selection': {
                name: 'Selection Sort',
                description: 'Selection Sort divides the input list into a sorted and an unsorted region. It repeatedly selects the smallest element from the unsorted region and moves it to the sorted region.',
                howItWorks: '1. Find the minimum element in the unsorted portion\n2. Swap it with the first unsorted element\n3. Expand the sorted portion by one\n4. Repeat until entire array is sorted',
                pseudocode: `procedure selectionSort(arr)
    n = length(arr)
    for i = 0 to n-1
        minIdx = i
        for j = i+1 to n-1
            if arr[j] < arr[minIdx]
                minIdx = j
            end if
        end for
        swap(arr[i], arr[minIdx])
    end for
end procedure`,
                timeComplexity: 'O(n²) for all cases',
                spaceComplexity: 'O(1) - sorts in-place',
                bestCase: 'O(n²) - always performs n²/2 comparisons',
                worstCase: 'O(n²) - always performs n²/2 comparisons',
                stable: false,
                inPlace: true,
                whenToUse: 'Small datasets or when memory write is expensive (minimizes swaps)'
            },
            'insertion': {
                name: 'Insertion Sort',
                description: 'Insertion Sort builds the final sorted array one element at a time by repeatedly inserting the next element into its correct position among previously sorted elements.',
                howItWorks: '1. Start with the second element\n2. Compare it with previous elements\n3. Shift larger elements to the right\n4. Insert the element in its correct position\n5. Repeat for all elements',
                pseudocode: `procedure insertionSort(arr)
    n = length(arr)
    for i = 1 to n-1
        key = arr[i]
        j = i-1
        while j >= 0 and arr[j] > key
            arr[j+1] = arr[j]
            j = j-1
        end while
        arr[j+1] = key
    end for
end procedure`,
                timeComplexity: 'O(n²) average and worst case, O(n) best case',
                spaceComplexity: 'O(1) - sorts in-place',
                bestCase: 'Already sorted array - O(n)',
                worstCase: 'Reverse sorted array - O(n²)',
                stable: true,
                inPlace: true,
                whenToUse: 'Small datasets or nearly sorted data - very efficient for partially sorted arrays'
            },
            'merge': {
                name: 'Merge Sort',
                description: 'Merge Sort is a divide-and-conquer algorithm that divides the array into halves, recursively sorts them, and then merges the sorted halves.',
                howItWorks: '1. Divide the array into two halves\n2. Recursively sort each half\n3. Merge the two sorted halves\n4. The merge operation combines two sorted arrays into one',
                pseudocode: `procedure mergeSort(arr, left, right)
    if left < right
        mid = floor((left+right)/2)
        mergeSort(arr, left, mid)
        mergeSort(arr, mid+1, right)
        merge(arr, left, mid, right)
    end if
end procedure

procedure merge(arr, left, mid, right)
    create temporary arrays L and R
    copy arr[left:mid] to L, arr[mid+1:right] to R
    i=0, j=0, k=left
    while i < length(L) and j < length(R)
        if L[i] <= R[j]
            arr[k] = L[i]; i++
        else
            arr[k] = R[j]; j++
        end if
        k++
    end while
    copy remaining elements
end procedure`,
                timeComplexity: 'O(n log n) for all cases',
                spaceComplexity: 'O(n) - requires temporary arrays',
                bestCase: 'O(n log n)',
                worstCase: 'O(n log n)',
                stable: true,
                inPlace: false,
                whenToUse: 'Large datasets when stable sorting is required, linked lists, external sorting'
            },
            'quick': {
                name: 'Quick Sort',
                description: 'Quick Sort is a divide-and-conquer algorithm that selects a pivot element and partitions the array around it, then recursively sorts the subarrays.',
                howItWorks: '1. Choose a pivot element\n2. Partition: elements less than pivot go left, greater go right\n3. Recursively sort left and right subarrays\n4. Pivot is in its final position after partition',
                pseudocode: `procedure quickSort(arr, low, high)
    if low < high
        pi = partition(arr, low, high)
        quickSort(arr, low, pi-1)
        quickSort(arr, pi+1, high)
    end if
end procedure

procedure partition(arr, low, high)
    pivot = arr[high]
    i = low-1
    for j = low to high-1
        if arr[j] < pivot
            i++
            swap(arr[i], arr[j])
        end if
    end for
    swap(arr[i+1], arr[high])
    return i+1
end procedure`,
                timeComplexity: 'O(n log n) average, O(n²) worst case',
                spaceComplexity: 'O(log n) for recursion stack',
                bestCase: 'O(n log n) - balanced partitions',
                worstCase: 'O(n²) - already sorted with bad pivot choice',
                stable: false,
                inPlace: true,
                whenToUse: 'Large datasets when average-case performance matters, in-place sorting needed'
            },
            'heap': {
                name: 'Heap Sort',
                description: 'Heap Sort uses a binary heap data structure to sort elements by building a max-heap and repeatedly extracting the maximum element.',
                howItWorks: '1. Build a max-heap from the array\n2. Swap root with last element\n3. Reduce heap size and heapify root\n4. Repeat until heap is empty',
                pseudocode: `procedure heapSort(arr)
    n = length(arr)
    for i = n/2-1 down to 0
        heapify(arr, n, i)
    end for
    for i = n-1 down to 1
        swap(arr[0], arr[i])
        heapify(arr, i, 0)
    end for
end procedure

procedure heapify(arr, n, i)
    largest = i
    left = 2*i+1, right = 2*i+2
    if left < n and arr[left] > arr[largest]
        largest = left
    end if
    if right < n and arr[right] > arr[largest]
        largest = right
    end if
    if largest != i
        swap(arr[i], arr[largest])
        heapify(arr, n, largest)
    end if
end procedure`,
                timeComplexity: 'O(n log n) for all cases',
                spaceComplexity: 'O(1) - sorts in-place',
                bestCase: 'O(n log n)',
                worstCase: 'O(n log n)',
                stable: false,
                inPlace: true,
                whenToUse: 'When guaranteed O(n log n) performance needed, memory is limited'
            }
        };
        
        return theories[algorithm] || theories['bubble'];
    }

        setupVisualizationToggle() {
        const toggleContainer = document.createElement('div');
        toggleContainer.className = 'viz-toggle';
        toggleContainer.innerHTML = `
            <button class="viz-toggle-btn active" data-viz="chart">📊 Chart View</button>
            <button class="viz-toggle-btn" data-viz="graph">🕸️ Graph View</button>
        `;
        
        const vizArea = document.getElementById('visualizationArea');
        if (vizArea && !vizArea.querySelector('.viz-toggle')) {
            vizArea.insertBefore(toggleContainer, vizArea.firstChild);
        }
        
        document.querySelectorAll('.viz-toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.viz-toggle-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const view = btn.dataset.viz;
                this.currentVizMode = view;
                if (view === 'chart') {
                    this.renderChartView();
                } else {
                    this.renderGraphView();
                }
            });
        });
    }
    
    renderChartView() {
        const vizArea = document.getElementById('visualizationArea');
        if (!vizArea) return;
        
        if (this.currentSteps && this.currentSteps.length > 0) {
            const currentArray = this.currentSteps[this.currentStepIndex]?.array || [];
            this.renderChart(currentArray);
        } else {
            vizArea.innerHTML += '<div class="chart-container"><canvas id="chartCanvas" class="chart-canvas"></canvas></div>';
            this.renderChart([45, 20, 65, 30, 80, 15, 50]);
        }
    }
    
    renderChart(array) {
        const canvas = document.getElementById('chartCanvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width || 600;
        const height = canvas.height || 300;
        canvas.width = width;
        canvas.height = height;
        
        ctx.clearRect(0, 0, width, height);
        
        if (!array || array.length === 0) return;
        
        const barWidth = width / array.length - 2;
        const maxVal = Math.max.apply(null, array);
        
        array.forEach((val, i) => {
            const barHeight = (val / maxVal) * (height - 50);
            const x = i * (barWidth + 2);
            const y = height - barHeight - 20;
            
            const gradient = ctx.createLinearGradient(x, y, x, height - 20);
            gradient.addColorStop(0, '#4a8af4');
            gradient.addColorStop(1, '#6ea8fe');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
            
            ctx.fillStyle = 'white';
            ctx.font = '10px Arial';
            ctx.fillText(val, x + barWidth/2 - 5, y - 5);
        });
    }
    
    renderGraphView() {
        const vizArea = document.getElementById('visualizationArea');
        if (!vizArea) return;
        
        if (this.currentCategory === 'graph') {
            const graphViz = new GraphVisualizer();
            graphViz.renderDefaultGraph();
        } else {
            vizArea.innerHTML += '<div style="text-align: center; padding: 50px; color: var(--text-muted);"><i class="fas fa-chart-line" style="font-size: 3rem; margin-bottom: 15px; display: block;"></i>Graph visualization is only available for Graph algorithms. Please switch to Graph tab.</div>';
        }
    }

    buildStudentSortingHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-database"></i> Array Input</label>
                    <input type="text" id="arrayInput" value="45, 20, 65, 30, 80, 15, 50" placeholder="Enter comma-separated numbers">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Algorithm</label>
                    <select id="algoSelect">
                        <option value="bubble">🫧 Bubble Sort</option>
                        <option value="selection">🎯 Selection Sort</option>
                        <option value="insertion">📝 Insertion Sort</option>
                        <option value="merge">🔀 Merge Sort</option>
                        <option value="quick">⚡ Quick Sort</option>
                        <option value="heap">🏔️ Heap Sort</option>
                        <option value="radix">🔢 Radix Sort</option>
                        <option value="counting">📊 Counting Sort</option>
                        <option value="cocktail">🍸 Cocktail Sort</option>
                        <option value="shell">🐚 Shell Sort</option>
                        <option value="comb">🔧 Comb Sort</option>
                    </select>
                </div>
                <div>
                    <button class="btn btn-primary" id="visualizeBtn"><i class="fas fa-play"></i> Run & Visualize</button>
                    <button class="btn btn-success" id="randomBtn"><i class="fas fa-dice"></i> Random Data</button>
                </div>
                <div class="slider-container">
                    <i class="fas fa-tachometer-alt"></i>
                    <input type="range" id="speedSlider" min="100" max="2000" value="${this.animationSpeed}" step="10" style="width: 160px;">
                    <span id="speedValue">Medium</span>
                </div>
            </div>
            <div class="row" style="margin-top: 20px;">
                <div>
                    <button class="btn" id="playBtn"><i class="fas fa-play"></i> Play</button>
                    <button class="btn" id="stepBtn"><i class="fas fa-step-forward"></i> Step</button>
                    <button class="btn btn-danger" id="resetBtn"><i class="fas fa-undo-alt"></i> Reset</button>
                </div>
            </div>
        `;
    }

    buildStudentSearchingHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-database"></i> Array Input</label>
                    <input type="text" id="arrayInput" value="10, 20, 30, 40, 50, 60, 70, 80, 90" placeholder="Enter sorted comma-separated numbers">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Algorithm</label>
                    <select id="algoSelect">
                        <option value="linear">🔍 Linear Search</option>
                        <option value="binary">🎯 Binary Search</option>
                        <option value="jump">🦘 Jump Search</option>
                        <option value="exponential">📈 Exponential Search</option>
                        <option value="ternary">🔢 Ternary Search</option>
                    </select>
                </div>
                <div class="input-group">
                    <label><i class="fas fa-bullseye"></i> Search Target</label>
                    <input type="number" id="searchTarget" value="50" placeholder="Number to find">
                </div>
                <div>
                    <button class="btn btn-primary" id="visualizeBtn"><i class="fas fa-search"></i> Run & Search</button>
                    <button class="btn btn-success" id="randomBtn"><i class="fas fa-dice"></i> Random Data</button>
                </div>
                <div class="slider-container">
                    <i class="fas fa-tachometer-alt"></i>
                    <input type="range" id="speedSlider" min="100" max="2000" value="${this.animationSpeed}" step="10" style="width: 160px;">
                    <span id="speedValue">Medium</span>
                </div>
            </div>
            <div class="row" style="margin-top: 20px;">
                <div>
                    <button class="btn" id="playBtn"><i class="fas fa-play"></i> Play</button>
                    <button class="btn" id="stepBtn"><i class="fas fa-step-forward"></i> Step</button>
                    <button class="btn btn-danger" id="resetBtn"><i class="fas fa-undo-alt"></i> Reset</button>
                </div>
            </div>
        `;
    }

    buildStudentGraphHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Graph Algorithm</label>
                    <select id="graphAlgoSelect">
                        <option value="bfs">🔍 Breadth First Search (BFS)</option>
                        <option value="dfs">🔎 Depth First Search (DFS)</option>
                        <option value="dijkstra">📏 Dijkstra's Algorithm</option>
                        <option value="bellmanFord">🔄 Bellman-Ford</option>
                        <option value="floydWarshall">🌟 Floyd-Warshall</option>
                        <option value="prim">🌲 Prim's MST</option>
                        <option value="kruskal">🌳 Kruskal's MST</option>
                    </select>
                </div>
                <div class="input-group">
                    <label><i class="fas fa-play-circle"></i> Start Node</label>
                    <input type="text" id="startNode" value="A" placeholder="e.g. A">
                </div>
                <div>
                    <button class="btn btn-primary" id="runGraphBtn"><i class="fas fa-play"></i> Run & Visualize</button>
                    <button class="btn btn-success" id="resetGraphBtn"><i class="fas fa-undo-alt"></i> Reset Graph</button>
                </div>
            </div>
            <div class="row" style="margin-top: 15px;">
                <div class="input-group" style="width: 100%;">
                    <label><i class="fas fa-edit"></i> Custom Graph (Edge List)</label>
                    <textarea id="edgeInput" placeholder="Format: A-B, B-C, C-D">A-B, A-C, B-D, C-E, D-E, E-F</textarea>
                </div>
            </div>
            <div class="code-hint">
                <i class="fas fa-info-circle"></i>
                <span>Format: <strong>A-B, B-C, C-D</strong> (comma separated node pairs)</span>
            </div>
        `;
    }

    setupStudentSortingEvents() {
        const self = this;
        const sorter = new SortingAlgorithms();
        
        document.getElementById('visualizeBtn').addEventListener('click', function() {
            try {
                const inputValue = document.getElementById('arrayInput').value;
                const algorithm = document.getElementById('algoSelect').value;
                const array = self.visualizer.parseArray(inputValue);
                
                if (array.length === 0) throw new Error('Invalid array input');
                
                self.currentAlgorithm = algorithm;
                self.steps = sorter.generateSteps(algorithm, array);
                self.currentStepIndex = -1;
                
                self.visualizer.applyStep(self.steps, self.currentStepIndex);
                document.getElementById('stepDisplay').textContent = 'Step 0 / ' + self.steps.length;
                self.complexityAnalyzer.updateDisplay(algorithm);
                
                self.addToHistory(algorithm, array);
                
                const messageDisplay = document.getElementById('messageDisplay');
                if (messageDisplay) {
                    messageDisplay.textContent = '✅ Steps generated! Click Play to start animation.';
                }
            } catch (error) {
                self.showError('Invalid input! Please enter comma-separated numbers.');
            }
        });
        
        document.getElementById('randomBtn').addEventListener('click', function() {
            const randomArray = Array.from({ length: 8 }, function() {
                return Math.floor(Math.random() * 80) + 10;
            });
            document.getElementById('arrayInput').value = randomArray.join(', ');
        });
        
        document.getElementById('algoSelect').addEventListener('change', function(e) {
            self.complexityAnalyzer.updateDisplay(e.target.value);
        });
        
        this.setupPlaybackControls();
    }

    setupStudentSearchingEvents() {
        const self = this;
        const searcher = new SearchingAlgorithms();
        
        document.getElementById('visualizeBtn').addEventListener('click', function() {
            try {
                const inputValue = document.getElementById('arrayInput').value;
                const algorithm = document.getElementById('algoSelect').value;
                const target = parseInt(document.getElementById('searchTarget').value);
                const array = self.visualizer.parseArray(inputValue);
                
                if (array.length === 0) throw new Error('Invalid array input');
                if (isNaN(target)) throw new Error('Invalid target value');
                
                self.currentAlgorithm = algorithm;
                self.steps = searcher.generateSteps(algorithm, array, target);
                self.currentStepIndex = -1;
                
                self.visualizer.applyStep(self.steps, self.currentStepIndex);
                document.getElementById('stepDisplay').textContent = 'Step 0 / ' + self.steps.length;
                self.complexityAnalyzer.updateDisplay(algorithm);
                
                self.addToHistory(algorithm, array);
                
                const messageDisplay = document.getElementById('messageDisplay');
                if (messageDisplay) {
                    messageDisplay.textContent = '✅ Search steps generated! Click Play to start.';
                }
            } catch (error) {
                self.showError('Invalid input! Please check your array and target value.');
            }
        });
        
        document.getElementById('randomBtn').addEventListener('click', function() {
            const randomArray = Array.from({ length: 10 }, function() {
                return Math.floor(Math.random() * 100) + 1;
            }).sort(function(a, b) { return a - b; });
            document.getElementById('arrayInput').value = randomArray.join(', ');
        });
        
        document.getElementById('algoSelect').addEventListener('change', function(e) {
            self.complexityAnalyzer.updateDisplay(e.target.value);
        });
        
        this.setupPlaybackControls();
    }

    setupStudentGraphEvents() {
        const self = this;
        const graphViz = new GraphVisualizer();
        
        document.getElementById('runGraphBtn').addEventListener('click', function() {
            try {
                const algorithm = document.getElementById('graphAlgoSelect').value;
                const startNode = document.getElementById('startNode').value.trim();
                const edgeInput = document.getElementById('edgeInput').value;
                const edges = edgeInput.split(',').map(function(e) {
                    return e.trim().split('-');
                }).filter(function(e) { return e.length === 2; });
                
                if (edges.length === 0) throw new Error('Invalid graph edges');
                if (algorithm !== 'floydWarshall' && !startNode) throw new Error('Start node required');
                
                graphViz.runAlgorithm(algorithm, startNode, edges);
                self.complexityAnalyzer.updateDisplay(algorithm);
                self.addToHistory(algorithm, [startNode]);
                
                const messageDisplay = document.getElementById('messageDisplay');
                if (messageDisplay) {
                    messageDisplay.textContent = '🕸️ Graph algorithm running...';
                }
            } catch (error) {
                self.showError('Invalid graph input! Use format: A-B, B-C, C-D');
            }
        });
        
        document.getElementById('resetGraphBtn').addEventListener('click', function() {
            graphViz.renderDefaultGraph();
            const messageDisplay = document.getElementById('messageDisplay');
            if (messageDisplay) {
                messageDisplay.textContent = '🔄 Graph reset to default';
            }
        });
    }

    setupPlaybackControls() {
        const self = this;
        const playBtn = document.getElementById('playBtn');
        const stepBtn = document.getElementById('stepBtn');
        const resetBtn = document.getElementById('resetBtn');
        
        if (!playBtn || !stepBtn || !resetBtn) return;
        
        playBtn.addEventListener('click', function() {
            if (self.isPlaying) {
                self.stopPlayback();
                playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            } else {
                self.startPlayback();
                playBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            }
        });
        
        stepBtn.addEventListener('click', function() {
            self.stopPlayback();
            if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            
            if (self.currentStepIndex < self.steps.length - 1) {
                self.currentStepIndex++;
                self.visualizer.applyStep(self.steps, self.currentStepIndex);
                document.getElementById('stepDisplay').textContent = 
                    'Step ' + (self.currentStepIndex + 1) + ' / ' + self.steps.length;
            }
        });
        
        resetBtn.addEventListener('click', function() {
            self.stopPlayback();
            if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            self.currentStepIndex = -1;
            self.visualizer.applyStep(self.steps, self.currentStepIndex);
            document.getElementById('stepDisplay').textContent = 'Step 0 / ' + self.steps.length;
        });
    }

    startPlayback() {
        const self = this;
        this.isPlaying = true;
        
        function playNextStep() {
            if (!self.isPlaying) return;
            
            if (self.currentStepIndex < self.steps.length - 1) {
                self.currentStepIndex++;
                self.visualizer.applyStep(self.steps, self.currentStepIndex);
                document.getElementById('stepDisplay').textContent = 
                    'Step ' + (self.currentStepIndex + 1) + ' / ' + self.steps.length;
                
                self.animationTimer = setTimeout(playNextStep, 2100 - self.animationSpeed);
            } else {
                self.isPlaying = false;
                const playBtn = document.getElementById('playBtn');
                if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            }
        }
        
        playNextStep();
    }

    stopPlayback() {
        this.isPlaying = false;
        if (this.animationTimer) {
            clearTimeout(this.animationTimer);
            this.animationTimer = null;
        }
    }

    // ==================== TEACHER VIEW ====================
    
    loadTeacherView(category, controlPanel) {
        controlPanel.innerHTML = '';
        
        if (category === 'sorting') {
            controlPanel.innerHTML = this.buildTeacherSortingHTML();
            this.visualizer.renderSortingBars([45, 20, 65, 30, 80, 15, 50]);
            this.setupTeacherSortingEvents();
            this.updateLegendDisplay('sorting');
        } else if (category === 'searching') {
            controlPanel.innerHTML = this.buildTeacherSearchingHTML();
            this.visualizer.renderSortingBars([10, 20, 30, 40, 50, 60, 70, 80, 90]);
            this.setupTeacherSearchingEvents();
            this.updateLegendDisplay('searching');
        } else if (category === 'graph') {
            controlPanel.innerHTML = this.buildTeacherGraphHTML();
            new GraphVisualizer().renderDefaultGraph();
            this.setupTeacherGraphEvents();
            this.updateLegendDisplay('graph');
        }
        
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay) {
            messageDisplay.textContent = '👨‍🏫 Select an algorithm, modify the logic if needed, and click Run & Visualize';
        }
    }

    buildTeacherSortingHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Algorithm</label>
                    <select id="teacherAlgoSelect">
                        <option value="bubble">🫧 Bubble Sort</option>
                        <option value="selection">🎯 Selection Sort</option>
                        <option value="insertion">📝 Insertion Sort</option>
                        <option value="merge">🔀 Merge Sort</option>
                        <option value="quick">⚡ Quick Sort</option>
                        <option value="heap">🏔️ Heap Sort</option>
                        <option value="custom">✨ Custom Algorithm</option>
                    </select>
                </div>
                <div class="input-group">
                    <label><i class="fas fa-database"></i> Array Input</label>
                    <input type="text" id="arrayInput" value="45, 20, 65, 30, 80, 15, 50">
                </div>
                <div>
                    <button class="btn btn-primary" id="runCodeBtn"><i class="fas fa-play"></i> Run & Visualize</button>
                    <button class="btn btn-success" id="randBtn"><i class="fas fa-dice"></i> Random</button>
                </div>
                <div class="slider-container">
                    <i class="fas fa-tachometer-alt"></i>
                    <input type="range" id="speedSlider" min="100" max="2000" value="${this.animationSpeed}" style="width:160px;">
                    <span id="speedValue">Medium</span>
                </div>
            </div>
            
            <div class="row" style="margin-top: 16px;">
                <div class="input-group" style="flex: 1;">
                    <label><i class="fas fa-code"></i> Algorithm Logic (Modify if needed)</label>
                    <textarea id="algoCode" class="algorithm-code-input" rows="12" spellcheck="false" style="font-family: 'Courier New', monospace;">// Bubble Sort Logic
// This will run step-by-step for visualization
function sort(arr) {
    let n = arr.length;
    let temp;
    for (let i = 0; i < n-1; i++) {
        for (let j = 0; j < n-i-1; j++) {
            if (arr[j] > arr[j+1]) {
                temp = arr[j];
                arr[j] = arr[j+1];
                arr[j+1] = temp;
            }
        }
    }
    return arr;
}</textarea>
                </div>
            </div>
            <div class="code-hint">
                <i class="fas fa-lightbulb"></i>
                <span><strong>Tip:</strong> Select "Custom Algorithm" to write your own sorting logic. The system will visualize each step automatically.</span>
            </div>
            
            <div class="row" style="margin-top:20px;">
                <div>
                    <button class="btn" id="teacherPlayBtn"><i class="fas fa-play"></i> Play</button>
                    <button class="btn" id="teacherStepBtn"><i class="fas fa-step-forward"></i> Step</button>
                    <button class="btn btn-danger" id="teacherResetBtn"><i class="fas fa-undo-alt"></i> Reset</button>
                </div>
                <div class="step-counter" id="teacherStepDisplay">Step 0 / 0</div>
            </div>
            <div class="execution-panel">
                <h4><i class="fas fa-terminal"></i> Output</h4>
                <div class="execution-output" id="execOut">Select algorithm and click Run</div>
            </div>
        `;
    }

    buildTeacherSearchingHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Algorithm</label>
                    <select id="teacherSearchAlgo">
                        <option value="linear">🔍 Linear Search</option>
                        <option value="binary">🎯 Binary Search</option>
                        <option value="custom">✨ Custom Algorithm</option>
                    </select>
                </div>
                <div class="input-group">
                    <label><i class="fas fa-database"></i> Array</label>
                    <input type="text" id="arrayInput" value="10, 20, 30, 40, 50, 60, 70, 80, 90">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-bullseye"></i> Target</label>
                    <input type="number" id="searchTarget" value="50">
                </div>
                <div>
                    <button class="btn btn-primary" id="runCodeBtn"><i class="fas fa-play"></i> Run & Search</button>
                    <button class="btn btn-success" id="randBtn"><i class="fas fa-dice"></i> Random</button>
                </div>
                <div class="slider-container">
                    <i class="fas fa-tachometer-alt"></i>
                    <input type="range" id="speedSlider" min="100" max="2000" value="${this.animationSpeed}" style="width:160px;">
                    <span id="speedValue">Medium</span>
                </div>
            </div>
            
            <div class="row" style="margin-top: 16px;">
                <div class="input-group" style="flex: 1;">
                    <label><i class="fas fa-code"></i> Search Logic (Modify if needed)</label>
                    <textarea id="algoCode" class="algorithm-code-input" rows="8" spellcheck="false" style="font-family: 'Courier New', monospace;">// Linear Search Logic
function search(arr, target) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === target) {
            return i;
        }
    }
    return -1;
}</textarea>
                </div>
            </div>
            
            <div class="row" style="margin-top:20px;">
                <div>
                    <button class="btn" id="teacherPlayBtn"><i class="fas fa-play"></i> Play</button>
                    <button class="btn" id="teacherStepBtn"><i class="fas fa-step-forward"></i> Step</button>
                    <button class="btn btn-danger" id="teacherResetBtn"><i class="fas fa-undo-alt"></i> Reset</button>
                </div>
                <div class="step-counter" id="teacherStepDisplay">Step 0 / 0</div>
            </div>
            <div class="execution-panel">
                <h4><i class="fas fa-terminal"></i> Output</h4>
                <div class="execution-output" id="execOut">Select algorithm and click Run</div>
            </div>
        `;
    }

    buildTeacherGraphHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Algorithm</label>
                    <select id="teacherGraphAlgo">
                        <option value="bfs">🔍 BFS (Breadth First Search)</option>
                        <option value="dfs">🔎 DFS (Depth First Search)</option>
                        <option value="dijkstra">📏 Dijkstra's Algorithm</option>
                        <option value="bellmanFord">🔄 Bellman-Ford</option>
                    </select>
                </div>
                <div class="input-group">
                    <label><i class="fas fa-play-circle"></i> Start Node</label>
                    <input type="text" id="startNode" value="A">
                </div>
                <div>
                    <button class="btn btn-primary" id="runCodeBtn"><i class="fas fa-play"></i> Run & Visualize</button>
                </div>
            </div>
            <div class="row" style="margin-top: 15px;">
                <div class="input-group" style="width: 100%;">
                    <label><i class="fas fa-edit"></i> Edge List (Format: A-B, B-C)</label>
                    <textarea id="edgeInput">A-B, A-C, B-D, C-E, D-E, E-F</textarea>
                </div>
            </div>
            
            <div class="row" style="margin-top: 16px;">
                <div class="input-group" style="flex: 1;">
                    <label><i class="fas fa-code"></i> Graph Traversal Logic (Modify if needed)</label>
                    <textarea id="algoCode" class="algorithm-code-input" rows="8" spellcheck="false" style="font-family: 'Courier New', monospace;">// BFS Logic
function traverse(graph, start) {
    let visited = [];
    let queue = [start];
    while (queue.length > 0) {
        let node = queue.shift();
        if (!visited.includes(node)) {
            visited.push(node);
            let neighbors = graph[node] || [];
            for (let n of neighbors) {
                if (!visited.includes(n)) queue.push(n);
            }
        }
    }
    return visited;
}</textarea>
                </div>
            </div>
            
            <div class="execution-panel">
                <h4><i class="fas fa-terminal"></i> Output</h4>
                <div class="execution-output" id="execOut">Select algorithm and click Run</div>
            </div>
        `;
    }

    setupTeacherSortingEvents() {
        const self = this;
        const sorter = new SortingAlgorithms();
        
        document.getElementById('runCodeBtn').addEventListener('click', function() {
            try {
                let algo = document.getElementById('teacherAlgoSelect').value;
                const arr = self.visualizer.parseArray(document.getElementById('arrayInput').value);
                
                if (arr.length === 0) throw new Error('Invalid array input');
                
                if (algo === 'custom') {
                    const code = document.getElementById('algoCode').value;
                    try {
                        const sortFunction = new Function('arr', code + ' return sort(arr);');
                        const result = sortFunction(arr.slice());
                        self.teacherSteps = self.generateCustomSortingSteps(arr.slice(), sortFunction);
                        algo = 'custom';
                    } catch (e) {
                        self.showError('Custom algorithm error: ' + e.message);
                        return;
                    }
                } else {
                    self.teacherSteps = sorter.generateSteps(algo, arr);
                }
                
                self.steps = self.teacherSteps;
                self.currentStepIndex = -1;
                self.visualizer.applyStep(self.steps, self.currentStepIndex);
                
                document.getElementById('teacherStepDisplay').textContent = 'Step 0 / ' + self.steps.length;
                document.getElementById('execOut').innerHTML = '<span style="color:#20c997;">✅ Algorithm: ' + algo + ' | Steps: ' + self.steps.length + ' | Logic applied successfully</span>';
                
                self.complexityAnalyzer.updateDisplay(algo);
                self.addToHistory(algo, arr);
                
                document.getElementById('messageDisplay').textContent = 'Ready! Click Play to start animation';
            } catch (error) {
                self.showError('Invalid input! Please check your array values.');
            }
        });
        
        document.getElementById('randBtn').addEventListener('click', function() {
            document.getElementById('arrayInput').value = Array.from({length: 8}, function() { return Math.floor(Math.random()*80)+10; }).join(',');
        });
        
        document.getElementById('teacherAlgoSelect').addEventListener('change', function() {
            const algo = this.value;
            const logicTextarea = document.getElementById('algoCode');
            const logicMap = {
                'bubble': '// Bubble Sort Logic\nfunction sort(arr) {\n    let n = arr.length;\n    let temp;\n    for (let i = 0; i < n-1; i++) {\n        for (let j = 0; j < n-i-1; j++) {\n            if (arr[j] > arr[j+1]) {\n                temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;\n            }\n        }\n    }\n    return arr;\n}',
                'selection': '// Selection Sort Logic\nfunction sort(arr) {\n    let n = arr.length;\n    for (let i = 0; i < n-1; i++) {\n        let minIdx = i;\n        for (let j = i+1; j < n; j++) {\n            if (arr[j] < arr[minIdx]) minIdx = j;\n        }\n        let temp = arr[i];\n        arr[i] = arr[minIdx];\n        arr[minIdx] = temp;\n    }\n    return arr;\n}',
                'insertion': '// Insertion Sort Logic\nfunction sort(arr) {\n    let n = arr.length;\n    for (let i = 1; i < n; i++) {\n        let key = arr[i];\n        let j = i - 1;\n        while (j >= 0 && arr[j] > key) {\n            arr[j+1] = arr[j];\n            j--;\n        }\n        arr[j+1] = key;\n    }\n    return arr;\n}',
                'merge': '// Merge Sort Logic\nfunction sort(arr) {\n    if (arr.length <= 1) return arr;\n    let mid = Math.floor(arr.length/2);\n    let left = sort(arr.slice(0, mid));\n    let right = sort(arr.slice(mid));\n    return merge(left, right);\n}\nfunction merge(left, right) {\n    let result = [];\n    let i = 0, j = 0;\n    while (i < left.length && j < right.length) {\n        if (left[i] < right[j]) result.push(left[i++]);\n        else result.push(right[j++]);\n    }\n    return result.concat(left.slice(i)).concat(right.slice(j));\n}',
                'quick': '// Quick Sort Logic\nfunction sort(arr) {\n    if (arr.length <= 1) return arr;\n    let pivot = arr[arr.length-1];\n    let left = [], right = [];\n    for (let i = 0; i < arr.length-1; i++) {\n        if (arr[i] < pivot) left.push(arr[i]);\n        else right.push(arr[i]);\n    }\n    return [...sort(left), pivot, ...sort(right)];\n}',
                'heap': '// Heap Sort Logic\nfunction sort(arr) {\n    let n = arr.length;\n    for (let i = Math.floor(n/2)-1; i >= 0; i--) heapify(arr, n, i);\n    for (let i = n-1; i > 0; i--) {\n        let temp = arr[0]; arr[0] = arr[i]; arr[i] = temp;\n        heapify(arr, i, 0);\n    }\n    return arr;\n}\nfunction heapify(arr, n, i) {\n    let largest = i, left = 2*i+1, right = 2*i+2;\n    if (left < n && arr[left] > arr[largest]) largest = left;\n    if (right < n && arr[right] > arr[largest]) largest = right;\n    if (largest !== i) {\n        let temp = arr[i]; arr[i] = arr[largest]; arr[largest] = temp;\n        heapify(arr, n, largest);\n    }\n}',
                'custom': '// Custom Algorithm\n// Write your own sorting logic here\nfunction sort(arr) {\n    // Example: Bubble Sort\n    let n = arr.length;\n    for (let i = 0; i < n-1; i++) {\n        for (let j = 0; j < n-i-1; j++) {\n            if (arr[j] > arr[j+1]) {\n                let temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;\n            }\n        }\n    }\n    return arr;\n}'
            };
            if (logicTextarea && logicMap[algo]) {
                logicTextarea.value = logicMap[algo];
            }
            if (algo !== 'custom') {
                self.complexityAnalyzer.updateDisplay(algo);
            }
        });
        
        this.setupTeacherPlaybackControls();
    }

    generateCustomSortingSteps(originalArray, sortFunction) {
        const steps = [];
        const arr = originalArray.slice();
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: 'Starting custom algorithm...'
        });
        
        try {
            const result = sortFunction(arr);
            steps.push({
                array: result.slice(),
                compared: [],
                swapped: [],
                sorted: Array.from({ length: result.length }, function(_, i) { return i; }),
                message: '✅ Custom algorithm completed!'
            });
        } catch (e) {
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: [],
                message: '❌ Error in custom algorithm: ' + e.message
            });
        }
        
        return steps;
    }

    setupTeacherSearchingEvents() {
        const self = this;
        const searcher = new SearchingAlgorithms();
        
        document.getElementById('runCodeBtn').addEventListener('click', function() {
            try {
                let algo = document.getElementById('teacherSearchAlgo').value;
                const arr = self.visualizer.parseArray(document.getElementById('arrayInput').value);
                const target = parseInt(document.getElementById('searchTarget').value);
                
                if (arr.length === 0) throw new Error('Invalid array input');
                if (isNaN(target)) throw new Error('Invalid target value');
                
                if (algo === 'custom') {
                    const code = document.getElementById('algoCode').value;
                    try {
                        const searchFunction = new Function('arr', 'target', code + ' return search(arr, target);');
                        self.teacherSteps = self.generateCustomSearchingSteps(arr.slice(), target, searchFunction);
                        algo = 'custom';
                    } catch (e) {
                        self.showError('Custom algorithm error: ' + e.message);
                        return;
                    }
                } else {
                    self.teacherSteps = searcher.generateSteps(algo, arr, target);
                }
                
                self.steps = self.teacherSteps;
                self.currentStepIndex = -1;
                self.visualizer.applyStep(self.steps, self.currentStepIndex);
                
                document.getElementById('teacherStepDisplay').textContent = 'Step 0 / ' + self.steps.length;
                document.getElementById('execOut').innerHTML = '<span style="color:#20c997;">✅ Algorithm: ' + algo + ' | Target: ' + target + ' | Steps: ' + self.steps.length + '</span>';
                
                self.complexityAnalyzer.updateDisplay(algo);
                self.addToHistory(algo, arr);
                
                document.getElementById('messageDisplay').textContent = 'Ready! Click Play to start animation';
            } catch (error) {
                self.showError('Invalid input! Please check your array and target value.');
            }
        });
        
        document.getElementById('randBtn').addEventListener('click', function() {
            document.getElementById('arrayInput').value = Array.from({length: 10}, function() { return Math.floor(Math.random()*100)+1; }).sort(function(a,b) { return a-b; }).join(',');
        });
        
        document.getElementById('teacherSearchAlgo').addEventListener('change', function() {
            const algo = this.value;
            const logicTextarea = document.getElementById('algoCode');
            const logicMap = {
                'linear': '// Linear Search Logic\nfunction search(arr, target) {\n    for (let i = 0; i < arr.length; i++) {\n        if (arr[i] === target) {\n            return i;\n        }\n    }\n    return -1;\n}',
                'binary': '// Binary Search Logic (Array must be sorted)\nfunction search(arr, target) {\n    let left = 0, right = arr.length - 1;\n    while (left <= right) {\n        let mid = Math.floor((left + right) / 2);\n        if (arr[mid] === target) return mid;\n        else if (arr[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}',
                'custom': '// Custom Search Algorithm\n// Write your own search logic here\nfunction search(arr, target) {\n    // Example: Linear Search\n    for (let i = 0; i < arr.length; i++) {\n        if (arr[i] === target) {\n            return i;\n        }\n    }\n    return -1;\n}'
            };
            if (logicTextarea && logicMap[algo]) {
                logicTextarea.value = logicMap[algo];
            }
            if (algo !== 'custom') {
                self.complexityAnalyzer.updateDisplay(algo);
            }
        });
        
        this.setupTeacherPlaybackControls();
    }

    generateCustomSearchingSteps(originalArray, target, searchFunction) {
        const steps = [];
        const arr = originalArray.slice();
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: 'Starting custom search for target: ' + target
        });
        
        try {
            const result = searchFunction(arr, target);
            if (result !== -1) {
                steps.push({
                    array: arr.slice(),
                    compared: [result],
                    swapped: [],
                    sorted: [result],
                    message: '✅ Target found at index ' + result + '!'
                });
            } else {
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [],
                    message: '❌ Target ' + target + ' not found in the array.'
                });
            }
        } catch (e) {
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: [],
                message: '❌ Error in custom algorithm: ' + e.message
            });
        }
        
        return steps;
    }

    setupTeacherGraphEvents() {
        const self = this;
        const gv = new GraphVisualizer();
        
        document.getElementById('runCodeBtn').addEventListener('click', function() {
            try {
                const algo = document.getElementById('teacherGraphAlgo').value;
                const start = document.getElementById('startNode').value.trim();
                const edges = document.getElementById('edgeInput').value.split(',').map(function(e) { return e.trim().split('-'); });
                
                if (edges.length === 0) throw new Error('Invalid graph edges');
                
                gv.runAlgorithm(algo, start, edges);
                document.getElementById('execOut').innerHTML = '<span style="color:#20c997;">✅ Algorithm: ' + algo.toUpperCase() + ' | Start: ' + start + ' | Running...</span>';
                
                self.complexityAnalyzer.updateDisplay(algo);
                self.addToHistory(algo, [start]);
                
                document.getElementById('messageDisplay').textContent = 'Graph traversal running...';
            } catch (error) {
                self.showError('Invalid graph input! Use format: A-B, B-C, C-D');
            }
        });
        
        document.getElementById('teacherGraphAlgo').addEventListener('change', function() {
            const algo = this.value;
            self.complexityAnalyzer.updateDisplay(algo);
        });
    }

    setupTeacherPlaybackControls() {
        const self = this;
        const playBtn = document.getElementById('teacherPlayBtn');
        const stepBtn = document.getElementById('teacherStepBtn');
        const resetBtn = document.getElementById('teacherResetBtn');
        const stepDisplay = document.getElementById('teacherStepDisplay');
        
        if (!playBtn || !stepBtn || !resetBtn) return;
        
        playBtn.addEventListener('click', function() {
            if (self.isPlaying) {
                self.stopPlayback();
                playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            } else {
                self.startTeacherPlayback(playBtn, stepDisplay);
                playBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            }
        });
        
        stepBtn.addEventListener('click', function() {
            self.stopPlayback();
            if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            
            if (self.currentStepIndex < self.teacherSteps.length - 1) {
                self.currentStepIndex++;
                self.visualizer.applyStep(self.teacherSteps, self.currentStepIndex);
                if (stepDisplay) {
                    stepDisplay.textContent = 'Step ' + (self.currentStepIndex + 1) + ' / ' + self.teacherSteps.length;
                }
            }
        });
        
        resetBtn.addEventListener('click', function() {
            self.stopPlayback();
            if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            self.currentStepIndex = -1;
            self.visualizer.applyStep(self.teacherSteps, -1);
            if (stepDisplay) {
                stepDisplay.textContent = 'Step 0 / ' + self.teacherSteps.length;
            }
        });
    }

    startTeacherPlayback(playBtn, stepDisplay) {
        const self = this;
        this.isPlaying = true;
        
        function playNextStep() {
            if (!self.isPlaying) return;
            
            if (self.currentStepIndex < self.teacherSteps.length - 1) {
                self.currentStepIndex++;
                self.visualizer.applyStep(self.teacherSteps, self.currentStepIndex);
                
                if (stepDisplay) {
                    stepDisplay.textContent = 'Step ' + (self.currentStepIndex + 1) + ' / ' + self.teacherSteps.length;
                }
                
                self.animationTimer = setTimeout(playNextStep, 2100 - self.animationSpeed);
            } else {
                self.isPlaying = false;
                if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            }
        }
        
        playNextStep();
    }

    // ==================== RESEARCHER VIEW ====================
    
    loadResearcherView(category, controlPanel) {
        controlPanel.innerHTML = '';
        
        if (category === 'sorting') {
            controlPanel.innerHTML = this.buildResearcherSortingHTML();
            this.visualizer.renderSortingBars([45, 20, 65, 30, 80, 15, 50]);
            this.setupResearcherSortingEvents();
            this.updateLegendDisplay('sorting');
        } else if (category === 'searching') {
            controlPanel.innerHTML = this.buildResearcherSearchingHTML();
            this.visualizer.renderSortingBars([10, 20, 30, 40, 50, 60, 70, 80, 90]);
            this.setupResearcherSearchingEvents();
            this.updateLegendDisplay('searching');
        } else if (category === 'graph') {
            controlPanel.innerHTML = this.buildResearcherGraphHTML();
            new GraphVisualizer().renderDefaultGraph();
            this.setupResearcherGraphEvents();
            this.updateLegendDisplay('graph');
        }
        
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay) {
            messageDisplay.textContent = '🔬 Configure parameters and run your experiment';
        }
    }

    buildResearcherSortingHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-flask"></i> Experiment Name</label>
                    <input type="text" id="expName" value="Sorting Experiment">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Algorithm</label>
                    <select id="teacherAlgoSelect">
                        <option value="bubble">🫧 Bubble Sort</option>
                        <option value="selection">🎯 Selection Sort</option>
                        <option value="insertion">📝 Insertion Sort</option>
                        <option value="merge">🔀 Merge Sort</option>
                        <option value="quick">⚡ Quick Sort</option>
                        <option value="heap">🏔️ Heap Sort</option>
                        <option value="custom">✨ Custom Algorithm</option>
                    </select>
                </div>
            </div>
            <div class="researcher-controls">
                <div class="input-group">
                    <label><i class="fas fa-database"></i> Array Input</label>
                    <input type="text" id="arrayInput" class="param-input" value="45, 20, 65, 30, 80, 15, 50">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-sliders-h"></i> Size (for random)</label>
                    <input type="number" id="arraySize" class="param-input" value="10" min="5" max="1000">
                </div>
            </div>
            
            <div class="row" style="margin-top: 16px;">
                <div class="input-group" style="flex: 1;">
                    <label><i class="fas fa-code"></i> Algorithm Logic (Modify for research)</label>
                    <textarea id="algoCode" class="algorithm-code-input" rows="10" spellcheck="false" style="font-family: 'Courier New', monospace;">// Bubble Sort Logic
function sort(arr) {
    let n = arr.length;
    let temp;
    for (let i = 0; i < n-1; i++) {
        for (let j = 0; j < n-i-1; j++) {
            if (arr[j] > arr[j+1]) {
                temp = arr[j];
                arr[j] = arr[j+1];
                arr[j+1] = temp;
            }
        }
    }
    return arr;
}</textarea>
                </div>
            </div>
            
            <div class="row" style="margin-top:20px;">
                <button class="btn btn-primary" id="runCodeBtn"><i class="fas fa-flask"></i> Run Experiment</button>
                <button class="btn btn-success" id="genDataBtn"><i class="fas fa-dice"></i> Generate Data</button>
                <button class="btn" id="exportTXTBtn"><i class="fas fa-file-alt"></i> Export TXT</button>
                <button class="btn" id="exportJSONBtn"><i class="fas fa-file-code"></i> Export JSON</button>
            </div>
            <div class="row" style="margin-top:20px;">
                <div>
                    <button class="btn" id="resPlayBtn"><i class="fas fa-play"></i> Play</button>
                    <button class="btn" id="resStepBtn"><i class="fas fa-step-forward"></i> Step</button>
                    <button class="btn btn-danger" id="resResetBtn"><i class="fas fa-undo-alt"></i> Reset</button>
                </div>
                <div class="step-counter" id="resStepDisplay">Step 0 / 0</div>
            </div>
            <div class="execution-panel">
                <h4><i class="fas fa-chart-bar"></i> Results</h4>
                <div class="execution-output" id="expOut">Ready to run experiment...</div>
            </div>
        `;
    }

    buildResearcherSearchingHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-flask"></i> Experiment Name</label>
                    <input type="text" id="expName" value="Searching Experiment">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Algorithm</label>
                    <select id="teacherSearchAlgo">
                        <option value="linear">🔍 Linear Search</option>
                        <option value="binary">🎯 Binary Search</option>
                        <option value="custom">✨ Custom Algorithm</option>
                    </select>
                </div>
            </div>
            <div class="researcher-controls">
                <div class="input-group">
                    <label><i class="fas fa-database"></i> Array</label>
                    <input type="text" id="arrayInput" class="param-input" value="10, 20, 30, 40, 50, 60, 70, 80, 90">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-bullseye"></i> Target</label>
                    <input type="number" id="searchTarget" class="param-input" value="50">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-sliders-h"></i> Size (for random)</label>
                    <input type="number" id="arraySize" class="param-input" value="10">
                </div>
            </div>
            
            <div class="row" style="margin-top: 16px;">
                <div class="input-group" style="flex: 1;">
                    <label><i class="fas fa-code"></i> Search Logic (Modify for research)</label>
                    <textarea id="algoCode" class="algorithm-code-input" rows="6" spellcheck="false" style="font-family: 'Courier New', monospace;">// Linear Search Logic
function search(arr, target) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === target) return i;
    }
    return -1;
}</textarea>
                </div>
            </div>
            
            <div class="row" style="margin-top:20px;">
                <button class="btn btn-primary" id="runCodeBtn"><i class="fas fa-flask"></i> Run Experiment</button>
                <button class="btn btn-success" id="genDataBtn"><i class="fas fa-dice"></i> Generate Data</button>
                <button class="btn" id="exportTXTBtn"><i class="fas fa-file-alt"></i> Export TXT</button>
                <button class="btn" id="exportJSONBtn"><i class="fas fa-file-code"></i> Export JSON</button>
            </div>
            <div class="row" style="margin-top:20px;">
                <div>
                    <button class="btn" id="resPlayBtn"><i class="fas fa-play"></i> Play</button>
                    <button class="btn" id="resStepBtn"><i class="fas fa-step-forward"></i> Step</button>
                    <button class="btn btn-danger" id="resResetBtn"><i class="fas fa-undo-alt"></i> Reset</button>
                </div>
                <div class="step-counter" id="resStepDisplay">Step 0 / 0</div>
            </div>
            <div class="execution-panel">
                <h4><i class="fas fa-chart-bar"></i> Results</h4>
                <div class="execution-output" id="expOut">Ready to run experiment...</div>
            </div>
        `;
    }

    buildResearcherGraphHTML() {
        return `
            <div class="row">
                <div class="input-group">
                    <label><i class="fas fa-flask"></i> Experiment Name</label>
                    <input type="text" id="expName" value="Graph Experiment">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-filter"></i> Algorithm</label>
                    <select id="teacherGraphAlgo">
                        <option value="bfs">🔍 BFS</option>
                        <option value="dfs">🔎 DFS</option>
                        <option value="dijkstra">📏 Dijkstra</option>
                        <option value="bellmanFord">🔄 Bellman-Ford</option>
                    </select>
                </div>
            </div>
            <div class="researcher-controls">
                <div class="input-group">
                    <label><i class="fas fa-play-circle"></i> Start Node</label>
                    <input type="text" id="startNode" class="param-input" value="A">
                </div>
                <div class="input-group">
                    <label><i class="fas fa-edit"></i> Edge List</label>
                    <input type="text" id="edgeInput" class="param-input" value="A-B, A-C, B-D, C-E, D-E, E-F">
                </div>
            </div>
            
            <div class="row" style="margin-top: 16px;">
                <div class="input-group" style="flex: 1;">
                    <label><i class="fas fa-code"></i> Traversal Logic (Modify for research)</label>
                    <textarea id="algoCode" class="algorithm-code-input" rows="6" spellcheck="false" style="font-family: 'Courier New', monospace;">// BFS Logic
function traverse(graph, start) {
    let visited = [];
    let queue = [start];
    while (queue.length > 0) {
        let node = queue.shift();
        if (!visited.includes(node)) {
            visited.push(node);
            let neighbors = graph[node] || [];
            for (let n of neighbors) {
                if (!visited.includes(n)) queue.push(n);
            }
        }
    }
    return visited;
}</textarea>
                </div>
            </div>
            
            <div class="row" style="margin-top:20px;">
                <button class="btn btn-primary" id="runCodeBtn"><i class="fas fa-flask"></i> Run Experiment</button>
                <button class="btn" id="exportTXTBtn"><i class="fas fa-file-alt"></i> Export TXT</button>
                <button class="btn" id="exportJSONBtn"><i class="fas fa-file-code"></i> Export JSON</button>
            </div>
            <div class="execution-panel">
                <h4><i class="fas fa-chart-bar"></i> Results</h4>
                <div class="execution-output" id="expOut">Ready to run experiment...</div>
            </div>
        `;
    }

    setupResearcherSortingEvents() {
        const self = this;
        const sorter = new SortingAlgorithms();
        
        document.getElementById('runCodeBtn').addEventListener('click', function() {
            try {
                let algo = document.getElementById('teacherAlgoSelect').value;
                const arr = self.visualizer.parseArray(document.getElementById('arrayInput').value);
                const startTime = performance.now();
                
                if (arr.length === 0) throw new Error('Invalid array input');
                
                if (algo === 'custom') {
                    const code = document.getElementById('algoCode').value;
                    try {
                        const sortFunction = new Function('arr', code + ' return sort(arr);');
                        self.researcherSteps = self.generateCustomSortingSteps(arr.slice(), sortFunction);
                        algo = 'custom';
                    } catch (e) {
                        self.showError('Custom algorithm error: ' + e.message);
                        return;
                    }
                } else {
                    self.researcherSteps = sorter.generateSteps(algo, arr);
                }
                
                const time = (performance.now() - startTime).toFixed(2);
                const comp = self.complexityAnalyzer.getComplexity(algo);
                
                self.steps = self.researcherSteps;
                self.currentStepIndex = -1;
                self.visualizer.applyStep(self.steps, self.currentStepIndex);
                document.getElementById('resStepDisplay').textContent = 'Step 0 / ' + self.steps.length;
                
                document.getElementById('expOut').innerHTML = '<div style="color:#20c997;font-weight:700;margin-bottom:12px;">✅ Experiment Completed</div>' +
                    '<div class="experiment-metrics">' +
                    '<div class="metric-box"><span class="metric-value">' + time + 'ms</span><span class="metric-label">Time</span></div>' +
                    '<div class="metric-box"><span class="metric-value">' + arr.length + '</span><span class="metric-label">Size</span></div>' +
                    '<div class="metric-box"><span class="metric-value">' + self.steps.length + '</span><span class="metric-label">Steps</span></div>' +
                    '</div>' +
                    '<div style="margin-top:12px;padding:12px;background:var(--bg-primary);border-radius:8px;"><strong>Complexity:</strong> Time: ' + comp.time + ' | Space: ' + comp.space + '</div>';
                
                self.complexityAnalyzer.updateDisplay(algo);
                self.experimentData = { name: document.getElementById('expName').value, category: 'sorting', algorithm: algo, executionTime: time, complexity: comp, steps: self.steps.length, inputSize: arr.length, timestamp: new Date().toISOString() };
                self.saveExperimentToHistory();
                document.getElementById('messageDisplay').textContent = 'Experiment done! Click Play to visualize';
            } catch (error) {
                self.showError('Invalid input! Please check your array values.');
            }
        });
        
        document.getElementById('genDataBtn').addEventListener('click', function() {
            const size = parseInt(document.getElementById('arraySize').value) || 10;
            document.getElementById('arrayInput').value = Array.from({length: size}, function() { return Math.floor(Math.random()*100)+1; }).join(',');
        });
        
        document.getElementById('teacherAlgoSelect').addEventListener('change', function() {
            const algo = this.value;
            const logicTextarea = document.getElementById('algoCode');
            const logicMap = {
                'bubble': '// Bubble Sort Logic\nfunction sort(arr) {\n    let n = arr.length;\n    let temp;\n    for (let i = 0; i < n-1; i++) {\n        for (let j = 0; j < n-i-1; j++) {\n            if (arr[j] > arr[j+1]) {\n                temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;\n            }\n        }\n    }\n    return arr;\n}',
                'selection': '// Selection Sort Logic\nfunction sort(arr) {\n    let n = arr.length;\n    for (let i = 0; i < n-1; i++) {\n        let minIdx = i;\n        for (let j = i+1; j < n; j++) {\n            if (arr[j] < arr[minIdx]) minIdx = j;\n        }\n        let temp = arr[i];\n        arr[i] = arr[minIdx];\n        arr[minIdx] = temp;\n    }\n    return arr;\n}',
                'insertion': '// Insertion Sort Logic\nfunction sort(arr) {\n    let n = arr.length;\n    for (let i = 1; i < n; i++) {\n        let key = arr[i];\n        let j = i - 1;\n        while (j >= 0 && arr[j] > key) {\n            arr[j+1] = arr[j];\n            j--;\n        }\n        arr[j+1] = key;\n    }\n    return arr;\n}',
                'merge': '// Merge Sort Logic\nfunction sort(arr) {\n    if (arr.length <= 1) return arr;\n    let mid = Math.floor(arr.length/2);\n    let left = sort(arr.slice(0, mid));\n    let right = sort(arr.slice(mid));\n    return merge(left, right);\n}\nfunction merge(left, right) {\n    let result = [];\n    let i = 0, j = 0;\n    while (i < left.length && j < right.length) {\n        if (left[i] < right[j]) result.push(left[i++]);\n        else result.push(right[j++]);\n    }\n    return result.concat(left.slice(i)).concat(right.slice(j));\n}',
                'quick': '// Quick Sort Logic\nfunction sort(arr) {\n    if (arr.length <= 1) return arr;\n    let pivot = arr[arr.length-1];\n    let left = [], right = [];\n    for (let i = 0; i < arr.length-1; i++) {\n        if (arr[i] < pivot) left.push(arr[i]);\n        else right.push(arr[i]);\n    }\n    return [...sort(left), pivot, ...sort(right)];\n}',
                'heap': '// Heap Sort Logic\nfunction sort(arr) {\n    let n = arr.length;\n    for (let i = Math.floor(n/2)-1; i >= 0; i--) heapify(arr, n, i);\n    for (let i = n-1; i > 0; i--) {\n        let temp = arr[0]; arr[0] = arr[i]; arr[i] = temp;\n        heapify(arr, i, 0);\n    }\n    return arr;\n}\nfunction heapify(arr, n, i) {\n    let largest = i, left = 2*i+1, right = 2*i+2;\n    if (left < n && arr[left] > arr[largest]) largest = left;\n    if (right < n && arr[right] > arr[largest]) largest = right;\n    if (largest !== i) {\n        let temp = arr[i]; arr[i] = arr[largest]; arr[largest] = temp;\n        heapify(arr, n, largest);\n    }\n}',
                'custom': '// Custom Algorithm\n// Write your own sorting logic here\nfunction sort(arr) {\n    // Example: Bubble Sort\n    let n = arr.length;\n    for (let i = 0; i < n-1; i++) {\n        for (let j = 0; j < n-i-1; j++) {\n            if (arr[j] > arr[j+1]) {\n                let temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;\n            }\n        }\n    }\n    return arr;\n}'
            };
            if (logicTextarea && logicMap[algo]) {
                logicTextarea.value = logicMap[algo];
            }
            if (algo !== 'custom') {
                self.complexityAnalyzer.updateDisplay(algo);
            }
        });
        
        document.getElementById('exportTXTBtn').addEventListener('click', function() { self.exportTXT(); });
        document.getElementById('exportJSONBtn').addEventListener('click', function() { self.exportJSON(); });
        this.setupResearcherPlaybackControls();
    }

    setupResearcherSearchingEvents() {
        const self = this;
        const searcher = new SearchingAlgorithms();
        
        document.getElementById('runCodeBtn').addEventListener('click', function() {
            try {
                let algo = document.getElementById('teacherSearchAlgo').value;
                const arr = self.visualizer.parseArray(document.getElementById('arrayInput').value);
                const target = parseInt(document.getElementById('searchTarget').value);
                const startTime = performance.now();
                
                if (arr.length === 0) throw new Error('Invalid array input');
                if (isNaN(target)) throw new Error('Invalid target value');
                
                if (algo === 'custom') {
                    const code = document.getElementById('algoCode').value;
                    try {
                        const searchFunction = new Function('arr', 'target', code + ' return search(arr, target);');
                        self.researcherSteps = self.generateCustomSearchingSteps(arr.slice(), target, searchFunction);
                        algo = 'custom';
                    } catch (e) {
                        self.showError('Custom algorithm error: ' + e.message);
                        return;
                    }
                } else {
                    self.researcherSteps = searcher.generateSteps(algo, arr, target);
                }
                
                const time = (performance.now() - startTime).toFixed(2);
                const comp = self.complexityAnalyzer.getComplexity(algo);
                
                self.steps = self.researcherSteps;
                self.currentStepIndex = -1;
                self.visualizer.applyStep(self.steps, self.currentStepIndex);
                document.getElementById('resStepDisplay').textContent = 'Step 0 / ' + self.steps.length;
                
                document.getElementById('expOut').innerHTML = '<div style="color:#20c997;font-weight:700;margin-bottom:12px;">✅ Experiment Completed</div>' +
                    '<div class="experiment-metrics">' +
                    '<div class="metric-box"><span class="metric-value">' + time + 'ms</span><span class="metric-label">Time</span></div>' +
                    '<div class="metric-box"><span class="metric-value">' + arr.length + '</span><span class="metric-label">Size</span></div>' +
                    '<div class="metric-box"><span class="metric-value">' + self.steps.length + '</span><span class="metric-label">Steps</span></div>' +
                    '</div>' +
                    '<div style="margin-top:12px;padding:12px;background:var(--bg-primary);border-radius:8px;"><strong>Complexity:</strong> Time: ' + comp.time + ' | Space: ' + comp.space + '</div>';
                
                self.complexityAnalyzer.updateDisplay(algo);
                self.experimentData = { name: document.getElementById('expName').value, category: 'searching', algorithm: algo, executionTime: time, complexity: comp, steps: self.steps.length, inputSize: arr.length, target: target, timestamp: new Date().toISOString() };
                self.saveExperimentToHistory();
                document.getElementById('messageDisplay').textContent = 'Experiment done! Click Play to visualize';
            } catch (error) {
                self.showError('Invalid input! Please check your array and target value.');
            }
        });
        
        document.getElementById('genDataBtn').addEventListener('click', function() {
            const size = parseInt(document.getElementById('arraySize').value) || 10;
            document.getElementById('arrayInput').value = Array.from({length: size}, function() { return Math.floor(Math.random()*100)+1; }).sort(function(a,b) { return a-b; }).join(',');
        });
        
        document.getElementById('teacherSearchAlgo').addEventListener('change', function() {
            const algo = this.value;
            const logicTextarea = document.getElementById('algoCode');
            const logicMap = {
                'linear': '// Linear Search Logic\nfunction search(arr, target) {\n    for (let i = 0; i < arr.length; i++) {\n        if (arr[i] === target) return i;\n    }\n    return -1;\n}',
                'binary': '// Binary Search Logic (Array must be sorted)\nfunction search(arr, target) {\n    let left = 0, right = arr.length - 1;\n    while (left <= right) {\n        let mid = Math.floor((left + right) / 2);\n        if (arr[mid] === target) return mid;\n        else if (arr[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}',
                'custom': '// Custom Search Algorithm\n// Write your own search logic here\nfunction search(arr, target) {\n    // Example: Linear Search\n    for (let i = 0; i < arr.length; i++) {\n        if (arr[i] === target) {\n            return i;\n        }\n    }\n    return -1;\n}'
            };
            if (logicTextarea && logicMap[algo]) {
                logicTextarea.value = logicMap[algo];
            }
            if (algo !== 'custom') {
                self.complexityAnalyzer.updateDisplay(algo);
            }
        });
        
        document.getElementById('exportTXTBtn').addEventListener('click', function() { self.exportTXT(); });
        document.getElementById('exportJSONBtn').addEventListener('click', function() { self.exportJSON(); });
        this.setupResearcherPlaybackControls();
    }

    setupResearcherGraphEvents() {
        const self = this;
        const gv = new GraphVisualizer();
        
        document.getElementById('runCodeBtn').addEventListener('click', function() {
            try {
                const algo = document.getElementById('teacherGraphAlgo').value;
                const start = document.getElementById('startNode').value.trim();
                const edges = document.getElementById('edgeInput').value.split(',').map(function(e) { return e.trim().split('-'); });
                const startTime = performance.now();
                
                if (edges.length === 0) throw new Error('Invalid graph edges');
                
                gv.runAlgorithm(algo, start, edges);
                const time = (performance.now() - startTime).toFixed(2);
                const comp = self.complexityAnalyzer.getComplexity(algo);
                
                document.getElementById('expOut').innerHTML = '<div style="color:#20c997;font-weight:700;margin-bottom:12px;">✅ Experiment Completed</div>' +
                    '<div class="experiment-metrics">' +
                    '<div class="metric-box"><span class="metric-value">' + time + 'ms</span><span class="metric-label">Time</span></div>' +
                    '<div class="metric-box"><span class="metric-value">' + edges.length + '</span><span class="metric-label">Edges</span></div>' +
                    '</div>' +
                    '<div style="margin-top:12px;padding:12px;background:var(--bg-primary);border-radius:8px;"><strong>Complexity:</strong> Time: ' + comp.time + ' | Space: ' + comp.space + '</div>';
                
                self.complexityAnalyzer.updateDisplay(algo);
                self.experimentData = { name: document.getElementById('expName').value, category: 'graph', algorithm: algo, executionTime: time, complexity: comp, inputSize: edges.length, startNode: start, timestamp: new Date().toISOString() };
                self.saveExperimentToHistory();
                document.getElementById('messageDisplay').textContent = 'Graph experiment completed!';
            } catch (error) {
                self.showError('Invalid graph input! Use format: A-B, B-C, C-D');
            }
        });
        
        document.getElementById('teacherGraphAlgo').addEventListener('change', function() {
            const algo = this.value;
            self.complexityAnalyzer.updateDisplay(algo);
        });
        
        document.getElementById('exportTXTBtn').addEventListener('click', function() { self.exportTXT(); });
        document.getElementById('exportJSONBtn').addEventListener('click', function() { self.exportJSON(); });
    }

    setupResearcherPlaybackControls() {
        const self = this;
        const playBtn = document.getElementById('resPlayBtn');
        const stepBtn = document.getElementById('resStepBtn');
        const resetBtn = document.getElementById('resResetBtn');
        const stepDisplay = document.getElementById('resStepDisplay');
        
        if (!playBtn || !stepBtn || !resetBtn) return;
        
        playBtn.addEventListener('click', function() {
            if (self.isPlaying) {
                self.stopPlayback();
                playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            } else {
                self.startResearcherPlayback(playBtn, stepDisplay);
                playBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            }
        });
        
        stepBtn.addEventListener('click', function() {
            self.stopPlayback();
            if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            if (self.currentStepIndex < self.researcherSteps.length - 1) {
                self.currentStepIndex++;
                self.visualizer.applyStep(self.researcherSteps, self.currentStepIndex);
                if (stepDisplay) stepDisplay.textContent = 'Step ' + (self.currentStepIndex + 1) + ' / ' + self.researcherSteps.length;
            }
        });
        
        resetBtn.addEventListener('click', function() {
            self.stopPlayback();
            if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            self.currentStepIndex = -1;
            self.visualizer.applyStep(self.researcherSteps, -1);
            if (stepDisplay) stepDisplay.textContent = 'Step 0 / ' + self.researcherSteps.length;
        });
    }

    startResearcherPlayback(playBtn, stepDisplay) {
        const self = this;
        this.isPlaying = true;
        
        function playNextStep() {
            if (!self.isPlaying) return;
            if (self.currentStepIndex < self.researcherSteps.length - 1) {
                self.currentStepIndex++;
                self.visualizer.applyStep(self.researcherSteps, self.currentStepIndex);
                if (stepDisplay) stepDisplay.textContent = 'Step ' + (self.currentStepIndex + 1) + ' / ' + self.researcherSteps.length;
                self.animationTimer = setTimeout(playNextStep, 2100 - self.animationSpeed);
            } else {
                self.isPlaying = false;
                if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i> Play';
            }
        }
        
        playNextStep();
    }

    // ==================== EXPORT FUNCTIONS ====================
    
    exportTXT() {
        if (!this.experimentData) { alert('Run experiment first!'); return; }
        const d = this.experimentData;
        const now = new Date();
        const content = '═══════════════════════════════════\n       ALGOVISION RESEARCH REPORT\n═══════════════════════════════════\n\n📋 OVERVIEW\n───────────────────────────────────\nName      : ' + d.name + '\nCategory  : ' + d.category + '\nAlgorithm : ' + (d.algorithm||'N/A') + '\nDate      : ' + now.toLocaleString() + '\nResearcher: ' + this.user.name + '\nEmail     : ' + this.user.email + '\n\n⚡ PERFORMANCE\n───────────────────────────────────\nTime      : ' + d.executionTime + 'ms\nSize      : ' + d.inputSize + ' elements\nSteps     : ' + (d.steps||0) + '\n\n📊 COMPLEXITY\n───────────────────────────────────\nTime      : ' + (d.complexity?.time||'N/A') + '\nSpace     : ' + (d.complexity?.space||'N/A') + '\n\n═══════════════════════════════════\nGenerated by AlgoVision v2.0\n' + now.toLocaleString();
        const blob = new Blob([content], { type: 'text/plain' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'AlgoVision_Report_' + Date.now() + '.txt';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    }

    exportJSON() {
        if (!this.experimentData) { alert('Run experiment first!'); return; }
        const json = { experiment: this.experimentData, researcher: { name: this.user.name, email: this.user.email }, exportedAt: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'AlgoVision_Data_' + Date.now() + '.json';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    }

    // ==================== HISTORY OPERATIONS ====================
    
    addToHistory(algoName, inputData) {
        const size = Array.isArray(inputData) ? inputData.length : (typeof inputData === 'string' ? inputData.split(',').length : 1);
        AlgoVisionDB.addHistory(this.user.id, {
            name: algoName,
            category: this.currentCategory,
            executionTime: 0,
            inputSize: size,
            complexity: {},
            steps: this.steps.length
        });
    }

    saveExperimentToHistory() {
        if (!this.experimentData) return;
        AlgoVisionDB.addHistory(this.user.id, {
            name: this.experimentData.name,
            category: this.experimentData.category,
            executionTime: this.experimentData.executionTime,
            inputSize: this.experimentData.inputSize,
            complexity: this.experimentData.complexity || {},
            steps: this.experimentData.steps || 0
        });
    }

    editHistoryItem(id) {
        const history = AlgoVisionDB.getUserHistory(this.user.id);
        const item = history.find(function(h) { return h.id === parseInt(id); });
        if (!item) return;
        const newName = prompt('✏️ Edit name:', item.name);
        if (newName && newName.trim()) {
            AlgoVisionDB.updateHistoryItem(this.user.id, parseInt(id), { name: newName.trim() });
            this.loadHistoryTab(document.getElementById('controlPanel'));
        }
    }

    deleteHistoryItem(id) {
        if (confirm('🗑️ Delete this entry?')) {
            AlgoVisionDB.deleteHistoryItem(this.user.id, parseInt(id));
            this.loadHistoryTab(document.getElementById('controlPanel'));
        }
    }

    openSavedModal() {
        const savedModal = document.getElementById('savedModal');
        const savedList = document.getElementById('savedList');
        if (!savedModal || !savedList) return;
        storageManager.renderSavedList('savedList');
        savedModal.classList.add('active');
    }

    saveCurrentVisualization() {
        const arrayInput = document.getElementById('arrayInput');
        const edgeInput = document.getElementById('edgeInput');
        const algoSelect = document.getElementById('algoSelect');
        
        const inputData = arrayInput ? arrayInput.value : (edgeInput ? edgeInput.value : '');
        const algoName = algoSelect ? algoSelect.options[algoSelect.selectedIndex]?.text : 'Custom';
        
        AlgoVisionDB.saveVisualization(this.user.id, {
            algorithm: this.currentAlgorithm,
            algorithmName: algoName,
            category: this.currentCategory,
            inputData: inputData,
            steps: this.steps
        });
        
        const saveBtn = document.getElementById('saveVisualizationBtn');
        if (saveBtn) {
            saveBtn.classList.add('saved');
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
            setTimeout(function() { saveBtn.classList.remove('saved'); saveBtn.innerHTML = '<i class="fas fa-bookmark"></i> Save'; }, 2500);
        }
    }

    showError(message) {
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay) {
            messageDisplay.textContent = '❌ ' + message;
            messageDisplay.style.color = '#ff4757';
            setTimeout(function() {
                messageDisplay.style.color = '';
            }, 4000);
        } else {
            alert('Error: ' + message);
        }
    }

    showAboutDialog() {
        alert('🔬 AlgoVision v2.0\n\nInteractive Algorithm Visualization Platform\n\n📊 11 Sorting Algorithms\n🔍 5 Searching Algorithms\n🕸️ 7 Graph Algorithms\n\n👥 Three User Roles:\n• Student - Learn & Visualize\n• Teacher - Demonstrate Algorithms\n• Researcher - Experiment & Analyze\n\n✨ New Features:\n• Custom Algorithm Support\n• Complete Complexity Comparison\n• Final Winner Determination\n• Step-by-Step Visualization\n\n🛠️ Built with: HTML5, CSS3, JavaScript\n💾 Storage: LocalStorage');
    }

    showHelpDialog() {
        alert('📚 AlgoVision Help\n\n1️⃣ Select a category tab\n2️⃣ Choose algorithm from dropdown\n3️⃣ Enter data or click Random\n4️⃣ Click "Run & Visualize"\n5️⃣ Use Play/Step controls for animation\n6️⃣ Adjust speed with slider\n7️⃣ Save with bookmark icon\n\n🔄 Switch accounts from user menu\n📊 Compare algorithms in Compare tab\n📚 View history in History tab\n\n✨ Custom Algorithm:\n• Select "Custom Algorithm" option\n• Write your own logic in the code editor\n• Click Run to execute and visualize');
    }

    updateLegendDisplay(category) {
        const legendArea = document.getElementById('legendArea');
        if (!legendArea) return;
        
        if (category === 'graph') {
            legendArea.innerHTML = `
                <div class="legend-item"><span class="color-box" style="background:#3a7bd5;"></span> Unvisited</div>
                <div class="legend-item"><span class="color-box" style="background:#ffc107;"></span> Visiting</div>
                <div class="legend-item"><span class="color-box" style="background:#20c997;"></span> Visited</div>
                <div class="legend-item"><span class="color-box" style="background:#ff4757;"></span> Current</div>
            `;
        } else {
            legendArea.innerHTML = `
                <div class="legend-item"><span class="color-box" style="background:#3a7bd5;"></span> Default</div>
                <div class="legend-item"><span class="color-box" style="background:#ffc107;"></span> Comparing</div>
                <div class="legend-item"><span class="color-box" style="background:#ff4757;"></span> Swapping</div>
                <div class="legend-item"><span class="color-box" style="background:#20c997;"></span> Sorted / Found</div>
                <div class="legend-item"><span class="color-box" style="background:#a855f7;"></span> Pivot</div>
            `;
        }
    }

    parseEdgesToGraph(edgeString) {
        const graph = {};
        if (!edgeString || !edgeString.trim()) return graph;
        
        const edges = edgeString.split(',').map(function(e) {
            return e.trim().split('-');
        });
        
        edges.forEach(function(pair) {
            const from = pair[0] ? pair[0].trim() : null;
            const to = pair[1] ? pair[1].trim() : null;
            
            if (from && to) {
                if (!graph[from]) graph[from] = [];
                if (!graph[to]) graph[to] = [];
                if (graph[from].indexOf(to) === -1) graph[from].push(to);
                if (graph[to].indexOf(from) === -1) graph[to].push(from);
            }
        });
        
        return graph;
    }

    escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// ==================== APPLICATION INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 AlgoVision Starting...');
    
    const activeSession = AlgoVisionDB.getSession();
    
    if (!activeSession) {
        console.log('❌ No active session - redirecting to login');
        window.location.href = 'index.html';
        return;
    }
    
    console.log('✅ Active session found for:', activeSession.name);
    
    window.app = new AlgoVision();
    
    console.log('✅ AlgoVision ready!');
});
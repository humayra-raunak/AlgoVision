/**
 * ============================================================
 * ALGOVISION ALGORITHM COMPARISON
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const session = AlgoVisionDB.getSession();
    if (!session) {
        window.location.href = 'index.html';
        return;
    }

    const complexity = new AlgorithmComplexity();
    const sorter = new SortingAlgorithms();

    // Update labels when selection changes
    const algo1Select = document.getElementById('algo1');
    const algo2Select = document.getElementById('algo2');

    function updateLabels() {
        const algo1Name = algo1Select.value;
        const algo2Name = algo2Select.value;

        document.getElementById('algo1Name').textContent = 
            algo1Name.charAt(0).toUpperCase() + algo1Name.slice(1) + ' Sort';
        document.getElementById('algo2Name').textContent = 
            algo2Name.charAt(0).toUpperCase() + algo2Name.slice(1) + ' Sort';
        document.getElementById('h1').textContent = 
            algo1Name.charAt(0).toUpperCase() + algo1Name.slice(1);
        document.getElementById('h2').textContent = 
            algo2Name.charAt(0).toUpperCase() + algo2Name.slice(1);
    }

    if (algo1Select) algo1Select.addEventListener('change', updateLabels);
    if (algo2Select) algo2Select.addEventListener('change', updateLabels);

    // Initial label update
    updateLabels();

    // Function to compare space/time complexity
    function compareComplexity(comp1, comp2) {
        // Parse complexity values: O(1), O(log n), O(n), O(n log n), O(n²), etc.
        const complexityOrder = {
            'O(1)': 0,
            'O(log n)': 1,
            'O(n)': 2,
            'O(n log n)': 3,
            'O(n²)': 4,
            'O(2^n)': 5
        };
        
        const rank1 = complexityOrder[comp1] !== undefined ? complexityOrder[comp1] : 10;
        const rank2 = complexityOrder[comp2] !== undefined ? complexityOrder[comp2] : 10;
        
        if (rank1 < rank2) return 'algo1';
        if (rank1 > rank2) return 'algo2';
        return 'tie';
    }

    // Compare button
    const compareBtn = document.getElementById('compareBtn');
    if (compareBtn) {
        compareBtn.addEventListener('click', function() {
            const algo1 = algo1Select.value;
            const algo2 = algo2Select.value;
            const size = parseInt(document.getElementById('inputSize').value) || 500;

            // Generate test array
            const testArray = Array.from({ length: size }, function() {
                return Math.floor(Math.random() * 10000);
            });

            // Measure Algorithm 1
            const startTime1 = performance.now();
            const steps1 = sorter.generateSteps(algo1, testArray.slice());
            const endTime1 = performance.now();
            const time1 = (endTime1 - startTime1).toFixed(2);

            // Measure Algorithm 2
            const startTime2 = performance.now();
            const steps2 = sorter.generateSteps(algo2, testArray.slice());
            const endTime2 = performance.now();
            const time2 = (endTime2 - startTime2).toFixed(2);

            // Get complexity data
            const comp1 = complexity.getComplexity(algo1);
            const comp2 = complexity.getComplexity(algo2);

            // Determine winners
            const timeWinner = parseFloat(time1) < parseFloat(time2) ? algo1 : algo2;
            const stepsWinner = steps1.length < steps2.length ? algo1 : algo2;
            const timeComplexityResult = compareComplexity(comp1.time, comp2.time);
            const spaceComplexityResult = compareComplexity(comp1.space, comp2.space);
            const timeComplexityWinner = timeComplexityResult === 'algo1' ? algo1 : timeComplexityResult === 'algo2' ? algo2 : 'tie';
            const spaceComplexityWinner = spaceComplexityResult === 'algo1' ? algo1 : spaceComplexityResult === 'algo2' ? algo2 : 'tie';

            // Update comparison table
            const compBody = document.getElementById('compBody');
            if (compBody) {
                // Build winner badges
                const timeComplexityBadge = timeComplexityWinner === 'tie' 
                    ? '<span class="winner-badge tie">🤝 Tie</span>' 
                    : '<span class="winner-badge">🏆 ' + timeComplexityWinner + '</span>';
                
                const spaceComplexityBadge = spaceComplexityWinner === 'tie' 
                    ? '<span class="winner-badge tie">🤝 Tie</span>' 
                    : '<span class="winner-badge">🏆 ' + spaceComplexityWinner + '</span>';
                
                // Calculate final winner based on all metrics
                let score1 = 0, score2 = 0;
                if (timeWinner === algo1) score1++;
                else if (timeWinner === algo2) score2++;
                
                if (stepsWinner === algo1) score1++;
                else if (stepsWinner === algo2) score2++;
                
                if (timeComplexityWinner === algo1) score1++;
                else if (timeComplexityWinner === algo2) score2++;
                
                if (spaceComplexityWinner === algo1) score1++;
                else if (spaceComplexityWinner === algo2) score2++;
                
                // Build final winner badge
                let finalWinnerBadge = '';
                if (score1 > score2) {
                    finalWinnerBadge = '<span class="winner-badge final">🏆 ' + algo1 + ' (' + score1 + '/4)</span>';
                } else if (score2 > score1) {
                    finalWinnerBadge = '<span class="winner-badge final">🏆 ' + algo2 + ' (' + score2 + '/4)</span>';
                } else {
                    finalWinnerBadge = '<span class="winner-badge tie">🤝 Tie (' + score1 + '/4)</span>';
                }
                
                compBody.innerHTML = `
                    <tr>
                        <td><strong>⏱️ Execution Time</strong></td>
                        <td>${time1} ms</td>
                        <td>${time2} ms</td>
                        <td><span class="winner-badge">🏆 ${timeWinner}</span></td>
                    </tr>
                    <tr>
                        <td><strong>🔢 Number of Steps</strong></td>
                        <td>${steps1.length}</td>
                        <td>${steps2.length}</td>
                        <td><span class="winner-badge">🏆 ${stepsWinner}</span></td>
                    </tr>
                    <tr>
                        <td><strong>⏱️ Time Complexity</strong></td>
                        <td>${comp1.time}</td>
                        <td>${comp2.time}</td>
                        <td>${timeComplexityBadge}</td>
                    </tr>
                    <tr>
                        <td><strong>💾 Space Complexity</strong></td>
                        <td>${comp1.space}</td>
                        <td>${comp2.space}</td>
                        <td>${spaceComplexityBadge}</td>
                    </tr>
                    <tr>
                        <td><strong>✅ Best Case</strong></td>
                        <td>${comp1.best}</td>
                        <td>${comp2.best}</td>
                        <td>-</td>
                    </tr>
                    <tr>
                        <td><strong>❌ Worst Case</strong></td>
                        <td>${comp1.worst}</td>
                        <td>${comp2.worst}</td>
                        <td>-</td>
                    </tr>
                    <tr style="background: linear-gradient(135deg, rgba(32,201,151,0.1), rgba(255,193,7,0.1)); border-top: 2px solid var(--accent-primary);">
                        <td><strong>🏆 OVERALL WINNER</strong></td>
                        <td colspan="2" style="text-align: center; font-weight: bold;">All Metrics Combined</td>
                        <td>${finalWinnerBadge}</td>
                    </tr>
                `;
            }

            // Show mini visualization of sorted arrays
            const viz1 = document.getElementById('viz1');
            const viz2 = document.getElementById('viz2');

            if (viz1 && steps1.length > 0) {
                const finalArray1 = steps1[steps1.length - 1].array;
                viz1.innerHTML = `
                    <p style="color: var(--text-secondary); margin: 10px 0;">
                        <strong>${algo1.charAt(0).toUpperCase() + algo1.slice(1)} Sort</strong><br>
                        Time: ${time1}ms | Steps: ${steps1.length}
                    </p>
                    <div style="display: flex; align-items: flex-end; height: 100px; gap: 2px;">
                        ${finalArray1.slice(0, 30).map(function(val) {
                            const maxVal = Math.max.apply(null, finalArray1);
                            const height = (val / maxVal) * 100;
                            return '<div style="background: var(--accent-primary); width: ' + (90 / 30) + '%; height: ' + height + '%; border-radius: 2px 2px 0 0;"></div>';
                        }).join('')}
                    </div>
                `;
            }

            if (viz2 && steps2.length > 0) {
                const finalArray2 = steps2[steps2.length - 1].array;
                viz2.innerHTML = `
                    <p style="color: var(--text-secondary); margin: 10px 0;">
                        <strong>${algo2.charAt(0).toUpperCase() + algo2.slice(1)} Sort</strong><br>
                        Time: ${time2}ms | Steps: ${steps2.length}
                    </p>
                    <div style="display: flex; align-items: flex-end; height: 100px; gap: 2px;">
                        ${finalArray2.slice(0, 30).map(function(val) {
                            const maxVal = Math.max.apply(null, finalArray2);
                            const height = (val / maxVal) * 100;
                            return '<div style="background: var(--success); width: ' + (90 / 30) + '%; height: ' + height + '%; border-radius: 2px 2px 0 0;"></div>';
                        }).join('')}
                    </div>
                `;
            }

            // Save comparison to history
            AlgoVisionDB.addHistory(session.id, {
                name: algo1 + ' vs ' + algo2 + ' Comparison',
                category: 'comparison',
                executionTime: Math.max(parseFloat(time1), parseFloat(time2)),
                inputSize: size,
                complexity: { time: comp1.time + ' vs ' + comp2.time, space: comp1.space + ' vs ' + comp2.space }
            });
        });
    }

    // Back button
    const backBtn = document.querySelector('.btn-primary');
    if (backBtn && backBtn.textContent.includes('Back')) {
        backBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'dashboard.html';
        });
    }
});
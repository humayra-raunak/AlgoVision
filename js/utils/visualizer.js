/**
 * ============================================================
 * ALGOVISION VISUALIZATION ENGINE
 * Renders bars and handles step-by-step animation
 * ============================================================
 */

class Visualizer {
    constructor() {
        this.container = document.getElementById('visualizationArea');
    }

    parseArray(str) {
        if (!str || typeof str !== 'string') return [];
        
        return str.split(',')
            .map(function(v) {
                const num = parseInt(v.trim(), 10);
                return isNaN(num) ? null : num;
            })
            .filter(function(n) { return n !== null && !isNaN(n); });
    }

    renderSortingBars(array, comparedIndices, swappedIndices, pivotIndex, sortedIndices) {
        comparedIndices = comparedIndices || [];
        swappedIndices = swappedIndices || [];
        sortedIndices = sortedIndices || [];
        
        if (!this.container) return;
        
        // Create bars wrapper
        this.container.innerHTML = '<div class="bars-wrapper" id="barsContainer"></div>';
        const barsContainer = document.getElementById('barsContainer');
        
        if (!barsContainer) return;
        
        const maxValue = Math.max.apply(null, array.concat([1]));
        
        // Update stats display
        const statsDisplay = document.getElementById('statsDisplay');
        if (statsDisplay) {
            statsDisplay.textContent = 'Elements: ' + array.length + ' | Max: ' + maxValue;
        }
        
        // Render each bar
        array.forEach(function(value, index) {
            const bar = document.createElement('div');
            bar.className = 'bar';
            
            const heightPercent = (value / maxValue) * 100;
            bar.style.height = Math.max(8, heightPercent) + '%';
            bar.style.width = (90 / array.length) + '%';
            bar.textContent = value;
            
            // Apply color classes based on state
            if (sortedIndices.indexOf(index) !== -1) {
                bar.classList.add('sorted');
            } else if (pivotIndex === index) {
                bar.classList.add('pivot');
            } else if (swappedIndices.indexOf(index) !== -1) {
                bar.classList.add('swap');
            } else if (comparedIndices.indexOf(index) !== -1) {
                bar.classList.add('compare');
            }
            
            barsContainer.appendChild(bar);
        });
    }

    applyStep(stepsArray, stepIndex) {
        if (!stepsArray || stepsArray.length === 0) {
            // Render default array
            this.renderSortingBars([45, 20, 65, 30, 80, 15, 50]);
            const messageDisplay = document.getElementById('messageDisplay');
            if (messageDisplay) messageDisplay.textContent = 'Ready to start';
            return;
        }
        
        if (stepIndex === -1) {
            // Show initial state
            if (stepsArray[0] && stepsArray[0].array) {
                this.renderSortingBars(stepsArray[0].array);
            }
            const messageDisplay = document.getElementById('messageDisplay');
            if (messageDisplay) messageDisplay.textContent = 'Ready to start visualization';
            return;
        }
        
        const step = stepsArray[stepIndex];
        if (!step) return;
        
        // Skip graph-type steps
        if (step.type === 'graph') return;
        
        // Render the step
        this.renderSortingBars(
            step.array || [],
            step.compared || [],
            step.swapped || [],
            step.pivot,
            step.sorted || []
        );
        
        // Update message
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay && step.message) {
            messageDisplay.textContent = step.message;
        }
    }
}
/**
 * ============================================================
 * ALGOVISION STORAGE MANAGER
 * Handles saved visualizations
 * ============================================================
 */

const storageManager = {
    saveVisualization: function(data) {
        const session = AlgoVisionDB.getSession();
        if (!session) {
            alert('❌ Please login first to save visualizations!');
            return false;
        }

        AlgoVisionDB.saveVisualization(session.id, data);
        return true;
    },

    getUserVisualizations: function() {
        const session = AlgoVisionDB.getSession();
        if (!session) return [];
        return AlgoVisionDB.getUserVisualizations(session.id);
    },

    deleteVisualization: function(vizId) {
        AlgoVisionDB.deleteVisualization(vizId);
    },

    renderSavedList: function(containerId) {
        const session = AlgoVisionDB.getSession();
        const container = document.getElementById(containerId);
        
        if (!container || !session) return;

        const savedItems = AlgoVisionDB.getUserVisualizations(session.id);

        if (savedItems.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 50px 20px; color: var(--text-muted);">
                    <i class="fas fa-bookmark" style="font-size: 5rem; display: block; margin-bottom: 20px; opacity: 0.4;"></i>
                    <p style="font-size: 1.2rem; font-weight: 600; margin-bottom: 8px;">No Saved Visualizations</p>
                    <p style="font-size: 0.9rem;">Click the bookmark icon to save interesting visualizations</p>
                </div>
            `;
            return;
        }

        // Sort by newest first
        const sortedItems = savedItems.slice().reverse();

        container.innerHTML = sortedItems.map(function(item) {
            const savedDate = new Date(item.savedAt);
            const formattedDate = savedDate.toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric'
            });
            const formattedTime = savedDate.toLocaleTimeString('en-US', {
                hour: '2-digit', minute: '2-digit'
            });

            const categoryEmoji = item.category === 'sorting' ? '🔢' : 
                                  item.category === 'searching' ? '🔍' : 
                                  item.category === 'graph' ? '🕸️' : '📊';

            return `
                <div class="saved-item">
                    <div class="saved-item-info">
                        <h4>${categoryEmoji} ${item.algorithmName || 'Algorithm'}</h4>
                        <p>
                            <i class="far fa-calendar-alt"></i> ${formattedDate} at ${formattedTime} 
                            | <i class="fas fa-tag"></i> ${item.category || 'N/A'}
                        </p>
                        ${item.inputData ? '<p style="font-size: 0.8rem; color: var(--text-muted);">📊 Input: ' + item.inputData.substring(0, 100) + '</p>' : ''}
                    </div>
                    <div class="saved-item-actions">
                        <button onclick="storageManager.deleteVisualization(${item.id}); storageManager.renderSavedList('${containerId}');" 
                            class="delete" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
};
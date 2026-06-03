/**
 * ============================================================
 * ALGOVISION COMPLEXITY ANALYZER
 * Provides time/space complexity for all algorithms with line-by-line analysis
 * ============================================================
 */

class AlgorithmComplexity {
    constructor() {
        this.complexityDatabase = {
            'bubble': {
                time: 'O(n²)',
                space: 'O(1)',
                best: 'O(n)',
                worst: 'O(n²)',
                description: 'Simple comparison-based sort. Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
                stable: true,
                inPlace: true,
                lineAnalysis: [
                    { line: 1, code: 'procedure bubbleSort(arr)', complexity: 'O(1)', explanation: 'Function declaration' },
                    { line: 2, code: '    n = length(arr)', complexity: 'O(1)', explanation: 'Constant time operation' },
                    { line: 3, code: '    for i = 0 to n-1', complexity: 'O(n)', explanation: 'Outer loop runs n times' },
                    { line: 4, code: '        for j = 0 to n-i-2', complexity: 'O(n²)', explanation: 'Inner loop runs approximately n²/2 times' },
                    { line: 5, code: '            if arr[j] > arr[j+1]', complexity: 'O(1)', explanation: 'Constant time comparison' },
                    { line: 6, code: '                swap(arr[j], arr[j+1])', complexity: 'O(1)', explanation: 'Constant time swap operation' },
                    { line: 7, code: '            end if', complexity: 'O(1)', explanation: 'End of conditional' },
                    { line: 8, code: '        end for', complexity: 'O(1)', explanation: 'End of inner loop' },
                    { line: 9, code: '    end for', complexity: 'O(1)', explanation: 'End of outer loop' },
                    { line: 10, code: 'end procedure', complexity: 'O(1)', explanation: 'Function end' }
                ]
            },
            'selection': {
                time: 'O(n²)',
                space: 'O(1)',
                best: 'O(n²)',
                worst: 'O(n²)',
                description: 'Divides the input list into a sorted and an unsorted region, and repeatedly selects the smallest element from the unsorted region.',
                stable: false,
                inPlace: true
            },
            'insertion': {
                time: 'O(n²)',
                space: 'O(1)',
                best: 'O(n)',
                worst: 'O(n²)',
                description: 'Builds the final sorted array one item at a time. Efficient for small data sets and nearly sorted data.',
                stable: true,
                inPlace: true
            },
            'merge': {
                time: 'O(n log n)',
                space: 'O(n)',
                best: 'O(n log n)',
                worst: 'O(n log n)',
                description: 'Divide and conquer algorithm that splits the array in half, recursively sorts each half, then merges them back together.',
                stable: true,
                inPlace: false
            },
            'quick': {
                time: 'O(n log n)',
                space: 'O(log n)',
                best: 'O(n log n)',
                worst: 'O(n²)',
                description: 'Divide and conquer algorithm that picks a pivot element and partitions the array around it.',
                stable: false,
                inPlace: true
            },
            'heap': {
                time: 'O(n log n)',
                space: 'O(1)',
                best: 'O(n log n)',
                worst: 'O(n log n)',
                description: 'Comparison-based sorting algorithm that uses a binary heap data structure to sort elements.',
                stable: false,
                inPlace: true
            },
            'radix': {
                time: 'O(d*(n+k))',
                space: 'O(n+k)',
                best: 'O(d*(n+k))',
                worst: 'O(d*(n+k))',
                description: 'Non-comparative sorting algorithm that sorts numbers by processing individual digits.',
                stable: true,
                inPlace: false
            },
            'counting': {
                time: 'O(n+k)',
                space: 'O(k)',
                best: 'O(n+k)',
                worst: 'O(n+k)',
                description: 'Non-comparative sorting algorithm that counts the frequency of each element and reconstructs the sorted array.',
                stable: true,
                inPlace: false
            },
            'cocktail': {
                time: 'O(n²)',
                space: 'O(1)',
                best: 'O(n)',
                worst: 'O(n²)',
                description: 'Bidirectional bubble sort that sorts in both directions, also known as cocktail shaker sort.',
                stable: true,
                inPlace: true
            },
            'shell': {
                time: 'O(n log² n)',
                space: 'O(1)',
                best: 'O(n log n)',
                worst: 'O(n²)',
                description: 'Generalization of insertion sort that allows exchange of far apart elements using a gap sequence.',
                stable: false,
                inPlace: true
            },
            'comb': {
                time: 'O(n²)',
                space: 'O(1)',
                best: 'O(n log n)',
                worst: 'O(n²)',
                description: 'Improvement on bubble sort using a gap sequence that shrinks by a factor of 1.3.',
                stable: false,
                inPlace: true
            },
            'linear': {
                time: 'O(n)',
                space: 'O(1)',
                best: 'O(1)',
                worst: 'O(n)',
                description: 'Sequentially checks each element of the list until a match is found or the whole list has been searched.',
                stable: true,
                inPlace: true
            },
            'binary': {
                time: 'O(log n)',
                space: 'O(1)',
                best: 'O(1)',
                worst: 'O(log n)',
                description: 'Searches a sorted array by repeatedly dividing the search interval in half.',
                stable: true,
                inPlace: true
            },
            'jump': {
                time: 'O(√n)',
                space: 'O(1)',
                best: 'O(1)',
                worst: 'O(√n)',
                description: 'Searches by jumping ahead by fixed steps and then doing linear search in the block.',
                stable: true,
                inPlace: true
            },
            'exponential': {
                time: 'O(log n)',
                space: 'O(1)',
                best: 'O(1)',
                worst: 'O(log n)',
                description: 'Finds range where element exists by exponential steps then does binary search.',
                stable: true,
                inPlace: true
            },
            'ternary': {
                time: 'O(log n)',
                space: 'O(1)',
                best: 'O(1)',
                worst: 'O(log n)',
                description: 'Divides array into three parts for searching instead of two like binary search.',
                stable: true,
                inPlace: true
            },
            'bfs': {
                time: 'O(V+E)',
                space: 'O(V)',
                best: 'O(V+E)',
                worst: 'O(V+E)',
                description: 'Traverses a graph level by level, visiting all neighbors before moving to the next level.',
                stable: true,
                inPlace: false
            },
            'dfs': {
                time: 'O(V+E)',
                space: 'O(V)',
                best: 'O(V+E)',
                worst: 'O(V+E)',
                description: 'Traverses a graph by exploring as far as possible along each branch before backtracking.',
                stable: true,
                inPlace: false
            },
            'dijkstra': {
                time: 'O((V+E) log V)',
                space: 'O(V)',
                best: 'O((V+E) log V)',
                worst: 'O((V+E) log V)',
                description: 'Finds shortest paths from source to all vertices in weighted graph using priority queue.',
                stable: true,
                inPlace: false
            },
            'bellmanFord': {
                time: 'O(VE)',
                space: 'O(V)',
                best: 'O(VE)',
                worst: 'O(VE)',
                description: 'Finds shortest paths from source to all vertices, handles negative edge weights.',
                stable: true,
                inPlace: false
            },
            'floydWarshall': {
                time: 'O(V³)',
                space: 'O(V²)',
                best: 'O(V³)',
                worst: 'O(V³)',
                description: 'Finds shortest paths between all pairs of vertices using dynamic programming.',
                stable: true,
                inPlace: false
            },
            'prim': {
                time: 'O((V+E) log V)',
                space: 'O(V)',
                best: 'O((V+E) log V)',
                worst: 'O((V+E) log V)',
                description: 'Finds minimum spanning tree using priority queue, grows tree from start vertex.',
                stable: true,
                inPlace: false
            },
            'kruskal': {
                time: 'O(E log E)',
                space: 'O(V)',
                best: 'O(E log E)',
                worst: 'O(E log E)',
                description: 'Finds minimum spanning tree using union-find, sorts edges by weight.',
                stable: true,
                inPlace: false
            }
        };
    }

    getComplexity(algorithmName) {
        const data = this.complexityDatabase[algorithmName];
        if (data) {
            return {
                time: data.time,
                space: data.space,
                best: data.best,
                worst: data.worst,
                description: data.description,
                stable: data.stable,
                inPlace: data.inPlace
            };
        }
        
        return {
            time: 'O(n)',
            space: 'O(1)',
            best: 'O(n)',
            worst: 'O(n)',
            description: 'Algorithm complexity information not available',
            stable: true,
            inPlace: true
        };
    }

    getLineAnalysis(algorithmName) {
        const data = this.complexityDatabase[algorithmName];
        return data && data.lineAnalysis ? data.lineAnalysis : null;
    }

    getFullInfo(algorithmName) {
        return this.complexityDatabase[algorithmName] || null;
    }

    updateDisplay(algorithmName) {
        const complexity = this.getComplexity(algorithmName);
        
        const timeEl = document.getElementById('timeComplexity');
        const spaceEl = document.getElementById('spaceComplexity');
        const bestEl = document.getElementById('bestCase');
        const worstEl = document.getElementById('worstCase');
        
        if (timeEl) timeEl.textContent = complexity.time;
        if (spaceEl) spaceEl.textContent = complexity.space;
        if (bestEl) bestEl.textContent = complexity.best;
        if (worstEl) worstEl.textContent = complexity.worst;
        
        [timeEl, spaceEl, bestEl, worstEl].forEach(function(el) {
            if (el) {
                el.style.transform = 'scale(1.1)';
                el.style.transition = 'transform 0.2s ease';
                setTimeout(function() {
                    el.style.transform = 'scale(1)';
                }, 200);
            }
        });
        
        this.displayLineAnalysis(algorithmName);
    }
    
    displayLineAnalysis(algorithmName) {
        const lineAnalysis = this.getLineAnalysis(algorithmName);
        const lineAnalysisDiv = document.getElementById('lineAnalysis');
        
        if (lineAnalysis && lineAnalysisDiv) {
            lineAnalysisDiv.style.display = 'block';
            let html = '<strong><i class="fas fa-code"></i> Line-by-Line Complexity Analysis:</strong><div style="margin-top: 10px;">';
            
            lineAnalysis.forEach(function(item) {
                html += `<div class="line-item">
                            <code>${item.code}</code>
                            <span class="complexity-badge time">${item.complexity}</span>
                            <span style="font-size: 11px; color: var(--text-muted); display: block;">${item.explanation}</span>
                         </div>`;
            });
            
            html += '</div>';
            lineAnalysisDiv.innerHTML = html;
        } else if (lineAnalysisDiv) {
            lineAnalysisDiv.style.display = 'none';
        }
    }

    analyzeCode(codeString) {
        let timeComplexity = 'O(n)';
        let spaceComplexity = 'O(1)';
        
        const forLoops = (codeString.match(/for\s*\(/g) || []).length;
        const whileLoops = (codeString.match(/while\s*\(/g) || []).length;
        const totalLoops = forLoops + whileLoops;
        
        const nestedLoops = (codeString.match(/for\s*\([^)]*\)\s*{[^}]*for\s*\(/g) || []).length;
        const totalNested = nestedLoops;
        
        if (totalNested > 0 || totalLoops > 2) {
            timeComplexity = 'O(n²)';
        } else if (codeString.includes('sort') || codeString.includes('merge') || codeString.includes('split')) {
            timeComplexity = 'O(n log n)';
        } else if (codeString.includes('binary') || codeString.includes('mid') || codeString.includes('half')) {
            timeComplexity = 'O(log n)';
        } else if (totalLoops === 0) {
            timeComplexity = 'O(1)';
        }
        
        if (codeString.includes('new Array') || codeString.includes('new Map') || 
            codeString.includes('new Set') || codeString.includes('push') || 
            codeString.includes('slice') || codeString.includes('concat')) {
            spaceComplexity = 'O(n)';
        }
        
        if (codeString.includes('new Array') && codeString.includes('new Array').length > 1) {
            spaceComplexity = 'O(n²)';
        }
        
        return {
            time: timeComplexity,
            space: spaceComplexity,
            best: timeComplexity,
            worst: timeComplexity
        };
    }

    getAllAlgorithms() {
        return Object.keys(this.complexityDatabase);
    }

    getAlgorithmsByCategory(category) {
        const all = Object.keys(this.complexityDatabase);
        
        if (category === 'sorting') {
            return all.filter(function(a) { return ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap', 'radix', 'counting', 'cocktail', 'shell', 'comb'].indexOf(a) !== -1; });
        } else if (category === 'searching') {
            return all.filter(function(a) { return ['linear', 'binary', 'jump', 'exponential', 'ternary'].indexOf(a) !== -1; });
        } else if (category === 'graph') {
            return all.filter(function(a) { return ['bfs', 'dfs', 'dijkstra', 'bellmanFord', 'floydWarshall', 'prim', 'kruskal'].indexOf(a) !== -1; });
        }
        
        return all;
    }
}
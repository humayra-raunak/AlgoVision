/**
 * ============================================================
 * ALGOVISION GRAPH ALGORITHMS
 * BFS, DFS, Dijkstra, Bellman-Ford, Floyd-Warshall, Prim, Kruskal
 * WITH CUSTOM ALGORITHM SUPPORT FOR TEACHER & RESEARCHER
 * ============================================================
 */

class GraphVisualizer {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.nodes = new Map();
        this.edges = [];
        this.animationQueue = [];
        this.isAnimating = false;
        this.weightedEdges = [];
        this.customCode = null; // For custom algorithm
        
        this.initializeCanvas();
    }

    initializeCanvas() {
        const container = document.getElementById('visualizationArea');
        if (container) {
            const existingCanvas = document.getElementById('graphCanvas');
            if (!existingCanvas) {
                container.innerHTML = '<canvas id="graphCanvas" class="graph-canvas"></canvas>';
            }
            this.canvas = document.getElementById('graphCanvas');
            if (this.canvas) {
                this.ctx = this.canvas.getContext('2d');
                this.resizeCanvas();
                window.addEventListener('resize', this.resizeCanvas.bind(this));
            }
        }
    }

    setCustomCode(code) {
        this.customCode = code;
    }

    resizeCanvas() {
        if (this.canvas && this.canvas.parentElement) {
            const containerWidth = this.canvas.parentElement.clientWidth;
            this.canvas.width = Math.max(containerWidth - 40, 300);
            this.canvas.height = 400;
            this.drawGraph();
        }
    }

    renderDefaultGraph() {
        this.nodes.clear();
        this.edges = [
            ['A', 'B'], ['A', 'C'], ['B', 'D'], 
            ['C', 'E'], ['D', 'F'], ['E', 'F']
        ];
        this.weightedEdges = [
            {from: 'A', to: 'B', weight: 4}, {from: 'A', to: 'C', weight: 2},
            {from: 'B', to: 'D', weight: 5}, {from: 'C', to: 'E', weight: 3},
            {from: 'D', to: 'F', weight: 1}, {from: 'E', to: 'F', weight: 2}
        ];
        this.buildGraphFromEdges();
        this.drawGraph();
    }

    buildGraphFromEdges() {
        const self = this;
        this.nodes.clear();
        
        this.edges.forEach(function(edge) {
            const from = edge[0];
            const to = edge[1];
            
            if (!self.nodes.has(from)) {
                self.nodes.set(from, { id: from, status: 'unvisited', x: 0, y: 0, distance: Infinity, prev: null });
            }
            if (!self.nodes.has(to)) {
                self.nodes.set(to, { id: to, status: 'unvisited', x: 0, y: 0, distance: Infinity, prev: null });
            }
        });
        
        this.calculateNodePositions();
        this.drawGraph();
    }

    calculateNodePositions() {
        const nodeArray = Array.from(this.nodes.values());
        const count = nodeArray.length;
        
        if (!this.canvas) return;
        
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 70;
        
        nodeArray.forEach(function(node, index) {
            const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
            node.x = centerX + radius * Math.cos(angle);
            node.y = centerY + radius * Math.sin(angle);
        });
    }

    drawGraph() {
        if (!this.ctx || !this.canvas) return;
        
        const ctx = this.ctx;
        
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const self = this;
        this.edges.forEach(function(edge) {
            const fromNode = self.nodes.get(edge[0]);
            const toNode = self.nodes.get(edge[1]);
            
            if (fromNode && toNode) {
                ctx.beginPath();
                ctx.moveTo(fromNode.x, fromNode.y);
                ctx.lineTo(toNode.x, toNode.y);
                ctx.strokeStyle = '#4a6a9e';
                ctx.lineWidth = 2.5;
                ctx.stroke();
                
                const weighted = self.weightedEdges.find(function(w) {
                    return (w.from === edge[0] && w.to === edge[1]) || (w.from === edge[1] && w.to === edge[0]);
                });
                
                if (weighted) {
                    const midX = (fromNode.x + toNode.x) / 2;
                    const midY = (fromNode.y + toNode.y) / 2;
                    ctx.fillStyle = '#ffc107';
                    ctx.font = 'bold 12px "Segoe UI"';
                    ctx.shadowBlur = 0;
                    ctx.fillText(weighted.weight, midX, midY - 5);
                }
            }
        });
        
        this.nodes.forEach(function(node) {
            ctx.beginPath();
            ctx.arc(node.x, node.y, 28, 0, 2 * Math.PI);
            
            switch(node.status) {
                case 'visiting':
                    ctx.fillStyle = '#ffc107';
                    break;
                case 'visited':
                    ctx.fillStyle = '#20c997';
                    break;
                case 'current':
                    ctx.fillStyle = '#ff4757';
                    break;
                default:
                    ctx.fillStyle = '#3a7bd5';
            }
            
            ctx.fill();
            ctx.strokeStyle = '#6ea8fe';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 18px "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.id, node.x, node.y);
            
            if (node.distance !== Infinity && node.distance !== undefined && node.distance !== 0) {
                ctx.fillStyle = '#ffc107';
                ctx.font = 'bold 11px "Segoe UI"';
                ctx.fillText(node.distance, node.x + 20, node.y - 20);
            }
        });
    }

    runAlgorithm(algorithm, startNodeId, edgeList) {
        this.isAnimating = false;
        this.animationQueue = [];
        
        this.edges = edgeList.filter(function(e) { return e.length === 2; });
        this.buildGraphFromEdges();
        
        if (algorithm !== 'floydWarshall' && !this.nodes.has(startNodeId)) {
            this.showMessage('Start node "' + startNodeId + '" not found in graph!', 'error');
            return;
        }
        
        this.nodes.forEach(function(node) {
            node.status = 'unvisited';
            node.distance = Infinity;
            node.prev = null;
        });
        this.drawGraph();
        
        const messageDisplay = document.getElementById('messageDisplay');
        
        // Handle custom algorithm
        if (algorithm === 'custom' && this.customCode) {
            this.runCustomAlgorithm(startNodeId, messageDisplay);
            return;
        }
        
        switch(algorithm) {
            case 'bfs':
                this.runBFS(startNodeId, messageDisplay);
                break;
            case 'dfs':
                this.runDFS(startNodeId, messageDisplay);
                break;
            case 'dijkstra':
                this.runDijkstra(startNodeId, messageDisplay);
                break;
            case 'bellmanFord':
                this.runBellmanFord(startNodeId, messageDisplay);
                break;
            case 'floydWarshall':
                this.runFloydWarshall(messageDisplay);
                break;
            case 'prim':
                this.runPrim(startNodeId, messageDisplay);
                break;
            case 'kruskal':
                this.runKruskal(messageDisplay);
                break;
            default:
                this.runBFS(startNodeId, messageDisplay);
        }
    }

    // Custom Algorithm Runner for Teacher/Researcher
    runCustomAlgorithm(startId, messageDisplay) {
        const self = this;
        
        try {
            // Create a graph representation for custom algorithm
            const graphData = {
                nodes: Array.from(this.nodes.keys()),
                edges: this.edges.map(e => ({ from: e[0], to: e[1] })),
                weightedEdges: this.weightedEdges,
                startNode: startId,
                adjacencyList: {}
            };
            
            // Build adjacency list
            this.nodes.forEach((node, id) => {
                graphData.adjacencyList[id] = [];
            });
            this.edges.forEach(edge => {
                if (!graphData.adjacencyList[edge[0]].includes(edge[1])) {
                    graphData.adjacencyList[edge[0]].push(edge[1]);
                }
                if (!graphData.adjacencyList[edge[1]].includes(edge[0])) {
                    graphData.adjacencyList[edge[1]].push(edge[0]);
                }
            });
            
            // Execute custom algorithm
            const customFunction = new Function('graph', 'start', this.customCode + ' return traverse(graph, start);');
            const result = customFunction(graphData, startId);
            
            if (result && Array.isArray(result)) {
                // Animate the result
                this.animateCustomTraversal(result, messageDisplay);
            } else {
                this.showMessage('Custom algorithm must return an array of visited nodes!', 'error');
            }
        } catch (error) {
            this.showMessage('Custom algorithm error: ' + error.message, 'error');
            console.error('Custom algorithm error:', error);
        }
        
        this.isAnimating = false;
    }

    animateCustomTraversal(visitedOrder, messageDisplay) {
        const self = this;
        let index = 0;
        
        function processNext() {
            if (index >= visitedOrder.length) {
                if (messageDisplay) messageDisplay.textContent = '✅ Custom algorithm complete!';
                self.isAnimating = false;
                return;
            }
            
            const nodeId = visitedOrder[index];
            
            if (self.nodes.has(nodeId)) {
                // Set current node
                self.nodes.forEach(n => {
                    if (n.id === nodeId) n.status = 'current';
                    else if (n.status === 'current') n.status = 'visited';
                });
                self.drawGraph();
                
                if (messageDisplay) {
                    messageDisplay.textContent = `🔧 Custom algorithm: processing node ${nodeId} (${index + 1}/${visitedOrder.length})`;
                }
                
                setTimeout(() => {
                    index++;
                    processNext();
                }, 600);
            } else {
                index++;
                processNext();
            }
        }
        
        this.isAnimating = true;
        processNext();
    }

    runBFS(startId, messageDisplay) {
        const self = this;
        const visited = new Set();
        const queue = [startId];
        
        this.isAnimating = true;
        
        if (this.nodes.has(startId)) {
            this.nodes.get(startId).status = 'current';
        }
        this.drawGraph();
        
        function processNext() {
            if (!self.isAnimating) return;
            
            if (queue.length === 0) {
                if (messageDisplay) messageDisplay.textContent = '✅ BFS traversal complete!';
                self.isAnimating = false;
                return;
            }
            
            const currentNodeId = queue.shift();
            
            if (!visited.has(currentNodeId)) {
                visited.add(currentNodeId);
                
                if (self.nodes.has(currentNodeId)) {
                    self.nodes.get(currentNodeId).status = 'current';
                }
                self.drawGraph();
                
                if (messageDisplay) {
                    messageDisplay.textContent = '🔍 BFS: Visiting node ' + currentNodeId;
                }
                
                const neighborIds = [];
                self.edges.forEach(function(edge) {
                    if (edge[0] === currentNodeId && !visited.has(edge[1]) && queue.indexOf(edge[1]) === -1) {
                        neighborIds.push(edge[1]);
                        queue.push(edge[1]);
                    }
                    if (edge[1] === currentNodeId && !visited.has(edge[0]) && queue.indexOf(edge[0]) === -1) {
                        neighborIds.push(edge[0]);
                        queue.push(edge[0]);
                    }
                });
                
                neighborIds.forEach(function(nid) {
                    if (self.nodes.has(nid)) {
                        self.nodes.get(nid).status = 'visiting';
                    }
                });
                self.drawGraph();
                
                setTimeout(function() {
                    if (self.nodes.has(currentNodeId)) {
                        self.nodes.get(currentNodeId).status = 'visited';
                    }
                    self.drawGraph();
                    
                    setTimeout(function() {
                        processNext();
                    }, 400);
                }, 500);
            } else {
                processNext();
            }
        }
        
        processNext();
    }

    runDFS(startId, messageDisplay) {
        const self = this;
        const visited = new Set();
        const stack = [startId];
        
        this.isAnimating = true;
        
        if (this.nodes.has(startId)) {
            this.nodes.get(startId).status = 'current';
        }
        this.drawGraph();
        
        function processNext() {
            if (!self.isAnimating) return;
            
            if (stack.length === 0) {
                if (messageDisplay) messageDisplay.textContent = '✅ DFS traversal complete!';
                self.isAnimating = false;
                return;
            }
            
            const currentNodeId = stack.pop();
            
            if (!visited.has(currentNodeId)) {
                visited.add(currentNodeId);
                
                if (self.nodes.has(currentNodeId)) {
                    self.nodes.get(currentNodeId).status = 'current';
                }
                self.drawGraph();
                
                if (messageDisplay) {
                    messageDisplay.textContent = '🔎 DFS: Exploring node ' + currentNodeId;
                }
                
                const neighborIds = [];
                self.edges.forEach(function(edge) {
                    if (edge[0] === currentNodeId && !visited.has(edge[1])) {
                        neighborIds.push(edge[1]);
                    }
                    if (edge[1] === currentNodeId && !visited.has(edge[0])) {
                        neighborIds.push(edge[0]);
                    }
                });
                
                neighborIds.reverse().forEach(function(nid) {
                    stack.push(nid);
                    if (self.nodes.has(nid)) {
                        self.nodes.get(nid).status = 'visiting';
                    }
                });
                self.drawGraph();
                
                setTimeout(function() {
                    if (self.nodes.has(currentNodeId)) {
                        self.nodes.get(currentNodeId).status = 'visited';
                    }
                    self.drawGraph();
                    
                    setTimeout(function() {
                        processNext();
                    }, 400);
                }, 500);
            } else {
                processNext();
            }
        }
        
        processNext();
    }

    runDijkstra(startId, messageDisplay) {
        const self = this;
        const distances = new Map();
        const visited = new Set();
        const pq = [];
        
        this.nodes.forEach(function(node, id) {
            distances.set(id, id === startId ? 0 : Infinity);
            if (id === startId) {
                pq.push({id: id, dist: 0});
                self.nodes.get(id).distance = 0;
            }
        });
        
        this.isAnimating = true;
        
        function processNext() {
            if (!self.isAnimating) return;
            
            if (pq.length === 0) {
                if (messageDisplay) messageDisplay.textContent = '✅ Dijkstra algorithm complete!';
                self.isAnimating = false;
                return;
            }
            
            pq.sort(function(a, b) { return a.dist - b.dist; });
            const current = pq.shift();
            
            if (visited.has(current.id)) {
                processNext();
                return;
            }
            
            visited.add(current.id);
            
            if (self.nodes.has(current.id)) {
                self.nodes.get(current.id).status = 'current';
            }
            self.drawGraph();
            
            if (messageDisplay) {
                messageDisplay.textContent = '📏 Dijkstra: Processing node ' + current.id + ' with distance ' + current.dist;
            }
            
            const neighbors = [];
            self.edges.forEach(function(edge) {
                if (edge[0] === current.id && !visited.has(edge[1])) {
                    neighbors.push({id: edge[1], from: current.id});
                }
                if (edge[1] === current.id && !visited.has(edge[0])) {
                    neighbors.push({id: edge[0], from: current.id});
                }
            });
            
            neighbors.forEach(function(neighbor) {
                const weighted = self.weightedEdges.find(function(w) {
                    return (w.from === current.id && w.to === neighbor.id) || (w.from === neighbor.id && w.to === current.id);
                });
                const weight = weighted ? weighted.weight : 1;
                const newDist = current.dist + weight;
                
                if (newDist < distances.get(neighbor.id)) {
                    distances.set(neighbor.id, newDist);
                    pq.push({id: neighbor.id, dist: newDist});
                    if (self.nodes.has(neighbor.id)) {
                        self.nodes.get(neighbor.id).distance = newDist;
                        self.nodes.get(neighbor.id).status = 'visiting';
                    }
                }
            });
            
            setTimeout(function() {
                if (self.nodes.has(current.id)) {
                    self.nodes.get(current.id).status = 'visited';
                }
                self.drawGraph();
                
                setTimeout(function() {
                    processNext();
                }, 600);
            }, 700);
        }
        
        processNext();
    }

    runBellmanFord(startId, messageDisplay) {
        const self = this;
        const distances = new Map();
        const nodesList = Array.from(this.nodes.keys());
        
        this.nodes.forEach(function(node, id) {
            distances.set(id, id === startId ? 0 : Infinity);
            if (id === startId) self.nodes.get(id).distance = 0;
        });
        
        if (messageDisplay) messageDisplay.textContent = '📏 Bellman-Ford: Running relaxation passes';
        
        for (let i = 0; i < nodesList.length - 1; i++) {
            let updated = false;
            
            this.edges.forEach(function(edge) {
                const from = edge[0];
                const to = edge[1];
                const weighted = self.weightedEdges.find(function(w) {
                    return (w.from === from && w.to === to);
                });
                const weight = weighted ? weighted.weight : 1;
                
                if (distances.get(from) !== Infinity && distances.get(from) + weight < distances.get(to)) {
                    distances.set(to, distances.get(from) + weight);
                    updated = true;
                    if (self.nodes.has(to)) self.nodes.get(to).distance = distances.get(to);
                }
                
                const weightedReverse = self.weightedEdges.find(function(w) {
                    return (w.from === to && w.to === from);
                });
                const weightReverse = weightedReverse ? weightedReverse.weight : 1;
                
                if (distances.get(to) !== Infinity && distances.get(to) + weightReverse < distances.get(from)) {
                    distances.set(from, distances.get(to) + weightReverse);
                    updated = true;
                    if (self.nodes.has(from)) self.nodes.get(from).distance = distances.get(from);
                }
            });
            
            if (!updated) break;
        }
        
        this.drawGraph();
        
        setTimeout(function() {
            if (messageDisplay) messageDisplay.textContent = '✅ Bellman-Ford algorithm complete!';
        }, 1000);
        
        this.isAnimating = false;
    }

    runFloydWarshall(messageDisplay) {
        const self = this;
        const nodesList = Array.from(this.nodes.keys());
        const n = nodesList.length;
        const dist = {};
        
        for (let i = 0; i < n; i++) {
            dist[nodesList[i]] = {};
            for (let j = 0; j < n; j++) {
                dist[nodesList[i]][nodesList[j]] = i === j ? 0 : Infinity;
            }
        }
        
        this.edges.forEach(function(edge) {
            const from = edge[0];
            const to = edge[1];
            const weighted = self.weightedEdges.find(function(w) {
                return (w.from === from && w.to === to);
            });
            const weight = weighted ? weighted.weight : 1;
            dist[from][to] = weight;
            dist[to][from] = weight;
        });
        
        if (messageDisplay) messageDisplay.textContent = '📏 Floyd-Warshall: Computing all-pairs shortest paths';
        
        for (let k = 0; k < n; k++) {
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < n; j++) {
                    const viaK = dist[nodesList[i]][nodesList[k]] + dist[nodesList[k]][nodesList[j]];
                    if (dist[nodesList[i]][nodesList[j]] > viaK) {
                        dist[nodesList[i]][nodesList[j]] = viaK;
                    }
                }
            }
        }
        
        let resultHtml = '<div style="padding: 12px; background: var(--bg-primary); border-radius: 8px; margin-top: 10px;">';
        resultHtml += '<strong style="color: #20c997;">📊 Floyd-Warshall Results (All-Pairs Shortest Paths):</strong><br><br>';
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                const distVal = dist[nodesList[i]][nodesList[j]];
                if (distVal !== Infinity && distVal !== 0) {
                    resultHtml += `${nodesList[i]} → ${nodesList[j]}: ${distVal}<br>`;
                }
            }
        }
        resultHtml += '</div>';
        
        const execOut = document.getElementById('execOut');
        if (execOut) execOut.innerHTML = resultHtml;
        
        if (messageDisplay) messageDisplay.textContent = '✅ Floyd-Warshall algorithm complete!';
        
        this.isAnimating = false;
    }

    runPrim(startId, messageDisplay) {
        const self = this;
        const visited = new Set();
        const mst = [];
        const edges = [];
        
        this.edges.forEach(function(edge) {
            const weighted = self.weightedEdges.find(function(w) {
                return (w.from === edge[0] && w.to === edge[1]);
            });
            edges.push({
                from: edge[0],
                to: edge[1],
                weight: weighted ? weighted.weight : 1
            });
        });
        
        visited.add(startId);
        
        if (messageDisplay) messageDisplay.textContent = '🌲 Prim: Building Minimum Spanning Tree from ' + startId;
        
        function findMinEdge() {
            let minEdge = null;
            for (let edge of edges) {
                if (visited.has(edge.from) && !visited.has(edge.to)) {
                    if (!minEdge || edge.weight < minEdge.weight) {
                        minEdge = edge;
                    }
                }
                if (visited.has(edge.to) && !visited.has(edge.from)) {
                    if (!minEdge || edge.weight < minEdge.weight) {
                        minEdge = {from: edge.to, to: edge.from, weight: edge.weight};
                    }
                }
            }
            return minEdge;
        }
        
        function processNext() {
            if (visited.size === self.nodes.size) {
                let resultHtml = '<div style="padding: 12px; background: var(--bg-primary); border-radius: 8px; margin-top: 10px;">';
                resultHtml += '<strong style="color: #20c997;">🌲 Minimum Spanning Tree Edges (Prim):</strong><br><br>';
                mst.forEach(function(edge) {
                    resultHtml += `${edge.from} — ${edge.to} (weight: ${edge.weight})<br>`;
                });
                const totalWeight = mst.reduce(function(sum, e) { return sum + e.weight; }, 0);
                resultHtml += `<br><strong>Total Weight: ${totalWeight}</strong>`;
                resultHtml += '</div>';
                
                const execOut = document.getElementById('execOut');
                if (execOut) execOut.innerHTML = resultHtml;
                
                if (messageDisplay) messageDisplay.textContent = '✅ Prim\'s algorithm complete! MST built.';
                self.isAnimating = false;
                return;
            }
            
            const minEdge = findMinEdge();
            if (minEdge) {
                mst.push(minEdge);
                visited.add(minEdge.to);
                
                if (self.nodes.has(minEdge.to)) {
                    self.nodes.get(minEdge.to).status = 'current';
                }
                self.drawGraph();
                
                setTimeout(function() {
                    if (self.nodes.has(minEdge.to)) {
                        self.nodes.get(minEdge.to).status = 'visited';
                    }
                    self.drawGraph();
                    
                    setTimeout(processNext, 600);
                }, 500);
            } else {
                self.isAnimating = false;
            }
        }
        
        this.isAnimating = true;
        processNext();
    }

    runKruskal(messageDisplay) {
        const self = this;
        const parent = new Map();
        const mst = [];
        
        this.nodes.forEach(function(node, id) {
            parent.set(id, id);
        });
        
        function find(node) {
            if (parent.get(node) !== node) {
                parent.set(node, find(parent.get(node)));
            }
            return parent.get(node);
        }
        
        function union(node1, node2) {
            const root1 = find(node1);
            const root2 = find(node2);
            if (root1 !== root2) {
                parent.set(root2, root1);
                return true;
            }
            return false;
        }
        
        const edges = [];
        this.edges.forEach(function(edge) {
            const weighted = self.weightedEdges.find(function(w) {
                return (w.from === edge[0] && w.to === edge[1]);
            });
            edges.push({
                from: edge[0],
                to: edge[1],
                weight: weighted ? weighted.weight : 1
            });
        });
        
        edges.sort(function(a, b) { return a.weight - b.weight; });
        
        if (messageDisplay) messageDisplay.textContent = '🌲 Kruskal: Finding Minimum Spanning Tree';
        
        for (let edge of edges) {
            if (union(edge.from, edge.to)) {
                mst.push(edge);
                if (self.nodes.has(edge.to)) {
                    self.nodes.get(edge.to).status = 'visiting';
                }
                if (self.nodes.has(edge.from)) {
                    self.nodes.get(edge.from).status = 'visiting';
                }
                self.drawGraph();
            }
        }
        
        setTimeout(function() {
            mst.forEach(function(edge) {
                if (self.nodes.has(edge.to)) self.nodes.get(edge.to).status = 'visited';
                if (self.nodes.has(edge.from)) self.nodes.get(edge.from).status = 'visited';
            });
            self.drawGraph();
            
            let resultHtml = '<div style="padding: 12px; background: var(--bg-primary); border-radius: 8px; margin-top: 10px;">';
            resultHtml += '<strong style="color: #20c997;">🌲 Minimum Spanning Tree Edges (Kruskal):</strong><br><br>';
            mst.forEach(function(edge) {
                resultHtml += `${edge.from} — ${edge.to} (weight: ${edge.weight})<br>`;
            });
            const totalWeight = mst.reduce(function(sum, e) { return sum + e.weight; }, 0);
            resultHtml += `<br><strong>Total Weight: ${totalWeight}</strong>`;
            resultHtml += '</div>';
            
            const execOut = document.getElementById('execOut');
            if (execOut) execOut.innerHTML = resultHtml;
            
            if (messageDisplay) messageDisplay.textContent = '✅ Kruskal\'s algorithm complete!';
        }, 1500);
        
        this.isAnimating = false;
    }

    resetGraph() {
        this.renderDefaultGraph();
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay) {
            messageDisplay.textContent = '🔄 Graph reset to default';
        }
        const execOut = document.getElementById('execOut');
        if (execOut) {
            execOut.innerHTML = 'Graph reset. Select an algorithm and click Run to visualize.';
        }
    }

    showMessage(msg, type) {
        const messageDisplay = document.getElementById('messageDisplay');
        if (messageDisplay) {
            messageDisplay.textContent = msg;
            messageDisplay.style.color = type === 'error' ? '#ff4757' : '#20c997';
            setTimeout(function() {
                messageDisplay.style.color = '';
            }, 3000);
        }
    }
}
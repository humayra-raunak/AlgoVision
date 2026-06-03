/**
 * ============================================================
 * ALGOVISION SEARCHING ALGORITHMS
 * Linear Search, Binary Search, Jump Search, Exponential Search, Ternary Search
 * ============================================================
 */

class SearchingAlgorithms {
    
    generateSteps(algorithmName, inputArray, targetValue) {
        const arr = inputArray.slice();
        
        switch(algorithmName) {
            case 'linear': return this.linearSearchSteps(arr, targetValue);
            case 'binary': return this.binarySearchSteps(arr, targetValue);
            case 'jump': return this.jumpSearchSteps(arr, targetValue);
            case 'exponential': return this.exponentialSearchSteps(arr, targetValue);
            case 'ternary': return this.ternarySearchSteps(arr, targetValue);
            default: return [];
        }
    }

    linearSearchSteps(arr, target) {
        const steps = [];
        const n = arr.length;
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: '🔍 Starting Linear Search for target: ' + target
        });
        
        for (let i = 0; i < n; i++) {
            const isFound = arr[i] === target;
            
            steps.push({
                array: arr.slice(),
                compared: [i],
                swapped: [],
                sorted: isFound ? [i] : [],
                message: 'Checking index ' + i + ': value ' + arr[i] + (isFound ? ' ✅ Target found!' : ' ✗ Not match')
            });
            
            if (isFound) {
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [i],
                    message: '🎯 Target ' + target + ' found at index ' + i + '!'
                });
                return steps;
            }
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: '❌ Target ' + target + ' not found in the array after checking all ' + n + ' elements.'
        });
        
        return steps;
    }

    binarySearchSteps(arr, target) {
        const steps = [];
        const sortedArr = arr.slice().sort(function(a, b) { return a - b; });
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: '📋 Binary search requires sorted array: [' + sortedArr.join(', ') + ']'
        });
        
        let left = 0;
        let right = sortedArr.length - 1;
        let stepCount = 0;
        
        while (left <= right) {
            stepCount++;
            const mid = Math.floor((left + right) / 2);
            
            steps.push({
                array: sortedArr.slice(),
                compared: [mid],
                swapped: [],
                pivot: mid,
                sorted: [],
                message: `Step ${stepCount}: Checking middle element at index ${mid}: ${sortedArr[mid]}`
            });
            
            if (sortedArr[mid] === target) {
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [mid],
                    message: `🎯 Target ${target} found at index ${mid} after ${stepCount} steps!`
                });
                return steps;
            } else if (sortedArr[mid] < target) {
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: Array.from({ length: mid + 1 }, function(_, i) { return i; }),
                    message: `${target} > ${sortedArr[mid]}, searching right half (indices ${mid+1} to ${right})`
                });
                left = mid + 1;
            } else {
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: Array.from({ length: sortedArr.length - mid }, function(_, i) { return mid + i; }),
                    message: `${target} < ${sortedArr[mid]}, searching left half (indices ${left} to ${mid-1})`
                });
                right = mid - 1;
            }
        }
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: `❌ Target ${target} not found in the array after ${stepCount} steps.`
        });
        
        return steps;
    }

    jumpSearchSteps(arr, target) {
        const steps = [];
        const sortedArr = arr.slice().sort(function(a, b) { return a - b; });
        const n = sortedArr.length;
        const step = Math.floor(Math.sqrt(n));
        let prev = 0;
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: `📋 Jump Search with step size: ${step}`
        });
        
        while (sortedArr[Math.min(step, n) - 1] < target) {
            prev = step;
            steps.push({
                array: sortedArr.slice(),
                compared: [Math.min(step, n) - 1],
                swapped: [],
                sorted: [],
                message: `Jumping to block starting at index ${prev}`
            });
            
            if (prev >= n) {
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [],
                    message: `❌ Target ${target} not found (beyond array bounds)`
                });
                return steps;
            }
        }
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: `🔍 Linear search in block starting at index ${prev}`
        });
        
        for (let i = prev; i < Math.min(step, n); i++) {
            steps.push({
                array: sortedArr.slice(),
                compared: [i],
                swapped: [],
                sorted: [],
                message: `Checking index ${i}: value ${sortedArr[i]}`
            });
            
            if (sortedArr[i] === target) {
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [i],
                    message: `🎯 Target ${target} found at index ${i}!`
                });
                return steps;
            }
        }
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: `❌ Target ${target} not found in the array.`
        });
        
        return steps;
    }

    exponentialSearchSteps(arr, target) {
        const steps = [];
        const sortedArr = arr.slice().sort(function(a, b) { return a - b; });
        const n = sortedArr.length;
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: '📋 Starting Exponential Search'
        });
        
        if (sortedArr[0] === target) {
            steps.push({
                array: sortedArr.slice(),
                compared: [0],
                swapped: [],
                sorted: [0],
                message: '🎯 Target found at index 0!'
            });
            return steps;
        }
        
        let i = 1;
        while (i < n && sortedArr[i] <= target) {
            steps.push({
                array: sortedArr.slice(),
                compared: [i],
                swapped: [],
                sorted: [],
                message: `Exponential step: checking index ${i}: ${sortedArr[i]}`
            });
            i = i * 2;
        }
        
        const left = Math.floor(i / 2);
        const right = Math.min(i, n - 1);
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: `🔍 Binary search in range [${left}, ${right}]`
        });
        
        let low = left;
        let high = right;
        let stepCount = 0;
        
        while (low <= high) {
            stepCount++;
            const mid = Math.floor((low + high) / 2);
            
            steps.push({
                array: sortedArr.slice(),
                compared: [mid],
                swapped: [],
                pivot: mid,
                sorted: [],
                message: `Step ${stepCount}: Binary search checking index ${mid}: ${sortedArr[mid]}`
            });
            
            if (sortedArr[mid] === target) {
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [mid],
                    message: `🎯 Target ${target} found at index ${mid}!`
                });
                return steps;
            } else if (sortedArr[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: `❌ Target ${target} not found in the array.`
        });
        
        return steps;
    }

    ternarySearchSteps(arr, target) {
        const steps = [];
        const sortedArr = arr.slice().sort(function(a, b) { return a - b; });
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: '📋 Starting Ternary Search'
        });
        
        let left = 0;
        let right = sortedArr.length - 1;
        let stepCount = 0;
        
        while (left <= right) {
            stepCount++;
            const mid1 = left + Math.floor((right - left) / 3);
            const mid2 = right - Math.floor((right - left) / 3);
            
            steps.push({
                array: sortedArr.slice(),
                compared: [mid1, mid2],
                swapped: [],
                pivot: mid1,
                sorted: [],
                message: `Step ${stepCount}: Checking mid1=${mid1} (${sortedArr[mid1]}) and mid2=${mid2} (${sortedArr[mid2]})`
            });
            
            if (sortedArr[mid1] === target) {
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [mid1],
                    message: `🎯 Target ${target} found at index ${mid1}!`
                });
                return steps;
            }
            
            if (sortedArr[mid2] === target) {
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [mid2],
                    message: `🎯 Target ${target} found at index ${mid2}!`
                });
                return steps;
            }
            
            if (target < sortedArr[mid1]) {
                right = mid1 - 1;
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [],
                    message: `${target} < ${sortedArr[mid1]}, searching left part`
                });
            } else if (target > sortedArr[mid2]) {
                left = mid2 + 1;
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [],
                    message: `${target} > ${sortedArr[mid2]}, searching right part`
                });
            } else {
                left = mid1 + 1;
                right = mid2 - 1;
                steps.push({
                    array: sortedArr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [],
                    message: `${sortedArr[mid1]} < ${target} < ${sortedArr[mid2]}, searching middle part`
                });
            }
        }
        
        steps.push({
            array: sortedArr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: `❌ Target ${target} not found in the array after ${stepCount} steps.`
        });
        
        return steps;
    }
}
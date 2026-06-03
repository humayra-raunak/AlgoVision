/**
 * ============================================================
 * ALGOVISION SORTING ALGORITHMS
 * All sorting algorithms with step-by-step generation
 * ============================================================
 */

class SortingAlgorithms {
    
    generateSteps(algorithmName, inputArray) {
        const arr = inputArray.slice();
        
        switch(algorithmName) {
            case 'bubble': return this.bubbleSortSteps(arr);
            case 'selection': return this.selectionSortSteps(arr);
            case 'insertion': return this.insertionSortSteps(arr);
            case 'merge': return this.mergeSortSteps(arr);
            case 'quick': return this.quickSortSteps(arr);
            case 'heap': return this.heapSortSteps(arr);
            case 'radix': return this.radixSortSteps(arr);
            case 'counting': return this.countingSortSteps(arr);
            case 'cocktail': return this.cocktailSortSteps(arr);
            case 'shell': return this.shellSortSteps(arr);
            case 'comb': return this.combSortSteps(arr);
            default: return [];
        }
    }

    bubbleSortSteps(arr) {
        const steps = [];
        const n = arr.length;
        
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                steps.push({
                    array: arr.slice(),
                    compared: [j, j + 1],
                    swapped: [],
                    sorted: Array.from({ length: i }, function(_, k) { return n - 1 - k; }),
                    message: 'Comparing ' + arr[j] + ' and ' + arr[j + 1] + ' at positions ' + j + ' and ' + (j+1),
                    iteration: {
                        pass: i + 1,
                        comparison: j + 1,
                        condition: 'if arr[' + j + '] > arr[' + (j+1) + ']',
                        conditionCheck: arr[j] + ' > ' + arr[j + 1] + ' ? ' + (arr[j] > arr[j + 1] ? 'YES - SWAP' : 'NO'),
                        operation: arr[j] > arr[j + 1] ? 'SWAP' : 'NO SWAP'
                    }
                });
                
                if (arr[j] > arr[j + 1]) {
                    const temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    
                    steps.push({
                        array: arr.slice(),
                        compared: [],
                        swapped: [j, j + 1],
                        sorted: Array.from({ length: i }, function(_, k) { return n - 1 - k; }),
                        message: '🔄 Swapped ' + arr[j] + ' and ' + arr[j + 1],
                        iteration: {
                            pass: i + 1,
                            comparison: j + 1,
                            condition: 'SWAP EXECUTED',
                            conditionCheck: 'Positions ' + j + ' ↔ ' + (j+1),
                            operation: 'SWAP'
                        }
                    });
                }
            }
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: Array.from({ length: i + 1 }, function(_, k) { return n - 1 - k; }),
                message: '✅ Element ' + arr[n - i - 1] + ' placed at position ' + (n - i - 1),
                iteration: {
                    pass: i + 1,
                    comparison: 'Complete',
                    condition: 'Pass ' + (i+1) + ' finished',
                    conditionCheck: 'Largest unsorted element placed',
                    operation: 'PASS COMPLETE'
                }
            });
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: n }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!',
            iteration: {
                pass: n - 1,
                comparison: 'Done',
                condition: 'arr is sorted',
                conditionCheck: 'All elements in order',
                operation: 'COMPLETE'
            }
        });
        
        return steps;
    }

    selectionSortSteps(arr) {
        const steps = [];
        const n = arr.length;
        
        for (let i = 0; i < n - 1; i++) {
            let minIndex = i;
            
            for (let j = i + 1; j < n; j++) {
                steps.push({
                    array: arr.slice(),
                    compared: [j, minIndex],
                    swapped: [],
                    pivot: i,
                    sorted: Array.from({ length: i }, function(_, k) { return k; }),
                    message: 'Finding minimum... Comparing ' + arr[j] + ' with current min ' + arr[minIndex],
                    iteration: {
                        pass: i + 1,
                        comparison: j - i,
                        condition: 'if arr[' + j + '] < arr[' + minIndex + ']',
                        conditionCheck: arr[j] + ' < ' + arr[minIndex] + ' ? ' + (arr[j] < arr[minIndex] ? 'YES' : 'NO'),
                        operation: arr[j] < arr[minIndex] ? 'UPDATE MIN' : 'NO UPDATE'
                    }
                });
                
                if (arr[j] < arr[minIndex]) {
                    minIndex = j;
                    steps.push({
                        array: arr.slice(),
                        compared: [minIndex],
                        swapped: [],
                        pivot: i,
                        sorted: Array.from({ length: i }, function(_, k) { return k; }),
                        message: '📌 New minimum found: ' + arr[minIndex] + ' at index ' + minIndex,
                        iteration: {
                            pass: i + 1,
                            comparison: j - i,
                            condition: 'minIndex = ' + minIndex,
                            conditionCheck: 'New minimum updated to index ' + minIndex,
                            operation: 'UPDATE MIN INDEX'
                        }
                    });
                }
            }
            
            if (minIndex !== i) {
                const temp = arr[i];
                arr[i] = arr[minIndex];
                arr[minIndex] = temp;
                
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [i, minIndex],
                    pivot: i,
                    sorted: Array.from({ length: i }, function(_, k) { return k; }),
                    message: '🔄 Placing minimum ' + arr[i] + ' at position ' + i,
                    iteration: {
                        pass: i + 1,
                        comparison: 'Swap',
                        condition: 'swap arr[' + i + '] and arr[' + minIndex + ']',
                        conditionCheck: 'Position ' + i + ' ↔ Position ' + minIndex,
                        operation: 'SWAP'
                    }
                });
            }
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: n }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    insertionSortSteps(arr) {
        const steps = [];
        const n = arr.length;
        
        for (let i = 1; i < n; i++) {
            const key = arr[i];
            let j = i - 1;
            
            steps.push({
                array: arr.slice(),
                compared: [i],
                swapped: [],
                sorted: Array.from({ length: i }, function(_, k) { return k; }),
                message: '📌 Inserting element ' + key + ' into sorted portion',
                iteration: {
                    pass: i,
                    comparison: 1,
                    condition: 'key = arr[' + i + ']',
                    conditionCheck: 'Element to insert: ' + key,
                    operation: 'MARK INSERT'
                }
            });
            
            let shiftCount = 0;
            while (j >= 0 && arr[j] > key) {
                shiftCount++;
                arr[j + 1] = arr[j];
                
                steps.push({
                    array: arr.slice(),
                    compared: [j],
                    swapped: [j + 1],
                    sorted: [],
                    message: '➡️ Shifting ' + arr[j] + ' to position ' + (j + 1),
                    iteration: {
                        pass: i,
                        comparison: shiftCount,
                        condition: 'while arr[' + j + '] > ' + key,
                        conditionCheck: arr[j] + ' > ' + key + ' ? YES',
                        operation: 'SHIFT'
                    }
                });
                
                j--;
            }
            
            arr[j + 1] = key;
            
            if (j + 1 !== i) {
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [j + 1],
                    sorted: Array.from({ length: i + 1 }, function(_, k) { return k; }),
                    message: '✅ Inserted ' + key + ' at position ' + (j + 1),
                    iteration: {
                        pass: i,
                        comparison: shiftCount + 1,
                        condition: 'arr[' + (j+1) + '] = key',
                        conditionCheck: 'Placement complete at index ' + (j+1),
                        operation: 'INSERT'
                    }
                });
            }
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: n }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    mergeSortSteps(arr) {
        const steps = [];
        
        function merge(arr, left, mid, right) {
            const leftArray = arr.slice(left, mid + 1);
            const rightArray = arr.slice(mid + 1, right + 1);
            
            let i = 0, j = 0, k = left;
            
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: [],
                message: `🔀 Merging subarrays [${left}..${mid}] and [${mid+1}..${right}]`
            });
            
            while (i < leftArray.length && j < rightArray.length) {
                steps.push({
                    array: arr.slice(),
                    compared: [left + i, mid + 1 + j],
                    swapped: [],
                    sorted: [],
                    message: 'Comparing ' + leftArray[i] + ' and ' + rightArray[j]
                });
                
                if (leftArray[i] <= rightArray[j]) {
                    arr[k] = leftArray[i];
                    steps.push({
                        array: arr.slice(),
                        compared: [],
                        swapped: [k],
                        sorted: [],
                        message: `📥 Taking ${leftArray[i]} from left array`
                    });
                    i++;
                } else {
                    arr[k] = rightArray[j];
                    steps.push({
                        array: arr.slice(),
                        compared: [],
                        swapped: [k],
                        sorted: [],
                        message: `📥 Taking ${rightArray[j]} from right array`
                    });
                    j++;
                }
                k++;
            }
            
            while (i < leftArray.length) {
                arr[k] = leftArray[i];
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [k],
                    sorted: [],
                    message: `📥 Taking remaining ${leftArray[i]} from left array`
                });
                i++;
                k++;
            }
            
            while (j < rightArray.length) {
                arr[k] = rightArray[j];
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [k],
                    sorted: [],
                    message: `📥 Taking remaining ${rightArray[j]} from right array`
                });
                j++;
                k++;
            }
            
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: Array.from({ length: right - left + 1 }, function(_, idx) { return left + idx; }),
                message: `✅ Merged subarray from index ${left} to ${right}`
            });
        }
        
        function mergeSortRecursive(arr, left, right) {
            if (left < right) {
                const mid = Math.floor((left + right) / 2);
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [],
                    message: `✂️ Dividing array at position ${mid}`
                });
                mergeSortRecursive(arr, left, mid);
                mergeSortRecursive(arr, mid + 1, right);
                merge(arr, left, mid, right);
            }
        }
        
        mergeSortRecursive(arr, 0, arr.length - 1);
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: arr.length }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    quickSortSteps(arr) {
        const steps = [];
        let partitionCount = 0;
        
        function partition(arr, low, high) {
            partitionCount++;
            const pivot = arr[high];
            let i = low - 1;
            
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                pivot: high,
                sorted: [],
                message: '🎯 Selected pivot: ' + pivot + ' at index ' + high,
                iteration: {
                    pass: partitionCount,
                    comparison: 1,
                    condition: 'pivot = arr[' + high + ']',
                    conditionCheck: 'Pivot value: ' + pivot,
                    operation: 'SELECT PIVOT'
                }
            });
            
            let compCount = 0;
            for (let j = low; j < high; j++) {
                compCount++;
                steps.push({
                    array: arr.slice(),
                    compared: [j, high],
                    swapped: [],
                    pivot: high,
                    sorted: [],
                    message: 'Comparing ' + arr[j] + ' with pivot ' + pivot,
                    iteration: {
                        pass: partitionCount,
                        comparison: compCount + 1,
                        condition: 'if arr[' + j + '] < pivot',
                        conditionCheck: arr[j] + ' < ' + pivot + ' ? ' + (arr[j] < pivot ? 'YES' : 'NO'),
                        operation: arr[j] < pivot ? 'SWAP' : 'SKIP'
                    }
                });
                
                if (arr[j] < pivot) {
                    i++;
                    const temp = arr[i];
                    arr[i] = arr[j];
                    arr[j] = temp;
                    
                    if (i !== j) {
                        steps.push({
                            array: arr.slice(),
                            compared: [],
                            swapped: [i, j],
                            pivot: high,
                            sorted: [],
                            message: '🔄 Swapped ' + arr[i] + ' and ' + arr[j],
                            iteration: {
                                pass: partitionCount,
                                comparison: compCount + 1,
                                condition: 'i++, swap arr[' + i + '] and arr[' + j + ']',
                                conditionCheck: 'Position ' + i + ' ↔ ' + j,
                                operation: 'SWAP'
                            }
                        });
                    }
                }
            }
            
            const temp = arr[i + 1];
            arr[i + 1] = arr[high];
            arr[high] = temp;
            
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [i + 1, high],
                pivot: null,
                sorted: [i + 1],
                message: '✅ Placed pivot ' + pivot + ' at correct position ' + (i + 1),
                iteration: {
                    pass: partitionCount,
                    comparison: compCount + 2,
                    condition: 'Place pivot at index ' + (i+1),
                    conditionCheck: 'Pivot position final: ' + (i+1),
                    operation: 'PARTITION COMPLETE'
                }
            });
            
            return i + 1;
        }
        
        function quickSortRecursive(arr, low, high) {
            if (low < high) {
                const pi = partition(arr, low, high);
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [],
                    message: `📌 Recursively sorting left part [${low}..${pi-1}]`,
                    iteration: {
                        pass: partitionCount,
                        comparison: 0,
                        condition: 'Recursive call for left',
                        conditionCheck: 'Range: ' + low + ' to ' + (pi-1),
                        operation: 'RECURSIVE LEFT'
                    }
                });
                quickSortRecursive(arr, low, pi - 1);
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [],
                    sorted: [],
                    message: `📌 Recursively sorting right part [${pi+1}..${high}]`,
                    iteration: {
                        pass: partitionCount,
                        comparison: 0,
                        condition: 'Recursive call for right',
                        conditionCheck: 'Range: ' + (pi+1) + ' to ' + high,
                        operation: 'RECURSIVE RIGHT'
                    }
                });
                quickSortRecursive(arr, pi + 1, high);
            }
        }
        
        quickSortRecursive(arr, 0, arr.length - 1);
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: arr.length }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    heapSortSteps(arr) {
        const steps = [];
        const n = arr.length;
        
        function heapify(arr, n, i) {
            let largest = i;
            const left = 2 * i + 1;
            const right = 2 * i + 2;
            
            if (left < n) {
                steps.push({
                    array: arr.slice(),
                    compared: [largest, left],
                    swapped: [],
                    sorted: [],
                    message: 'Comparing parent ' + arr[largest] + ' with left child ' + arr[left]
                });
                
                if (arr[left] > arr[largest]) {
                    largest = left;
                }
            }
            
            if (right < n) {
                steps.push({
                    array: arr.slice(),
                    compared: [largest, right],
                    swapped: [],
                    sorted: [],
                    message: 'Comparing with right child ' + arr[right]
                });
                
                if (arr[right] > arr[largest]) {
                    largest = right;
                }
            }
            
            if (largest !== i) {
                const temp = arr[i];
                arr[i] = arr[largest];
                arr[largest] = temp;
                
                steps.push({
                    array: arr.slice(),
                    compared: [],
                    swapped: [i, largest],
                    sorted: [],
                    message: '🔄 Heapify: Swapped ' + arr[i] + ' and ' + arr[largest]
                });
                
                heapify(arr, n, largest);
            }
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: '🏗️ Building max heap from array'
        });
        
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            heapify(arr, n, i);
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: '✅ Max heap built successfully'
        });
        
        for (let i = n - 1; i > 0; i--) {
            const temp = arr[0];
            arr[0] = arr[i];
            arr[i] = temp;
            
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [0, i],
                sorted: Array.from({ length: n - i - 1 }, function(_, k) { return n - 1 - k; }),
                message: '📤 Moving root ' + arr[i] + ' to sorted position'
            });
            
            heapify(arr, i, 0);
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: n }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    radixSortSteps(arr) {
        const steps = [];
        
        function getMax(arr) {
            return Math.max.apply(null, arr);
        }
        
        const max = getMax(arr);
        
        for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: [],
                message: '📊 Sorting by digit place: ' + exp + "'s place"
            });
            
            const output = new Array(arr.length).fill(0);
            const count = new Array(10).fill(0);
            
            for (let i = 0; i < arr.length; i++) {
                const digit = Math.floor(arr[i] / exp) % 10;
                count[digit]++;
                steps.push({
                    array: arr.slice(),
                    compared: [i],
                    swapped: [],
                    sorted: [],
                    message: `Counting digit ${digit} for value ${arr[i]}`
                });
            }
            
            for (let i = 1; i < 10; i++) {
                count[i] += count[i - 1];
            }
            
            for (let i = arr.length - 1; i >= 0; i--) {
                const digit = Math.floor(arr[i] / exp) % 10;
                output[count[digit] - 1] = arr[i];
                count[digit]--;
            }
            
            for (let i = 0; i < arr.length; i++) {
                arr[i] = output[i];
            }
            
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: [],
                message: '✅ After sorting by ' + exp + "'s place"
            });
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: arr.length }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    countingSortSteps(arr) {
        const steps = [];
        
        const max = Math.max.apply(null, arr);
        const min = Math.min.apply(null, arr);
        const range = max - min + 1;
        const count = new Array(range).fill(0);
        const output = new Array(arr.length).fill(0);
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: [],
            message: '📊 Counting frequency of elements (range: ' + min + ' to ' + max + ')'
        });
        
        for (let i = 0; i < arr.length; i++) {
            count[arr[i] - min]++;
            steps.push({
                array: arr.slice(),
                compared: [i],
                swapped: [],
                sorted: [],
                message: `Counting ${arr[i]}: frequency = ${count[arr[i] - min]}`
            });
        }
        
        for (let i = 1; i < range; i++) {
            count[i] += count[i - 1];
        }
        
        for (let i = arr.length - 1; i >= 0; i--) {
            output[count[arr[i] - min] - 1] = arr[i];
            count[arr[i] - min]--;
        }
        
        for (let i = 0; i < arr.length; i++) {
            arr[i] = output[i];
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: arr.length }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    cocktailSortSteps(arr) {
        const steps = [];
        const n = arr.length;
        let swapped = true;
        let start = 0;
        let end = n - 1;
        
        while (swapped) {
            swapped = false;
            
            for (let i = start; i < end; i++) {
                steps.push({
                    array: arr.slice(),
                    compared: [i, i + 1],
                    swapped: [],
                    sorted: Array.from({ length: n - end - 1 }, function(_, k) { return end + 1 + k; }),
                    message: '➡️ Forward pass: Comparing ' + arr[i] + ' and ' + arr[i + 1]
                });
                
                if (arr[i] > arr[i + 1]) {
                    const temp = arr[i];
                    arr[i] = arr[i + 1];
                    arr[i + 1] = temp;
                    swapped = true;
                    
                    steps.push({
                        array: arr.slice(),
                        compared: [],
                        swapped: [i, i + 1],
                        sorted: Array.from({ length: n - end - 1 }, function(_, k) { return end + 1 + k; }),
                        message: '🔄 Forward pass: Swapped ' + arr[i] + ' and ' + arr[i + 1]
                    });
                }
            }
            
            if (!swapped) break;
            
            swapped = false;
            end--;
            
            for (let i = end - 1; i >= start; i--) {
                steps.push({
                    array: arr.slice(),
                    compared: [i, i + 1],
                    swapped: [],
                    sorted: Array.from({ length: n - end - 1 }, function(_, k) { return end + 1 + k; }),
                    message: '⬅️ Backward pass: Comparing ' + arr[i] + ' and ' + arr[i + 1]
                });
                
                if (arr[i] > arr[i + 1]) {
                    const temp = arr[i];
                    arr[i] = arr[i + 1];
                    arr[i + 1] = temp;
                    swapped = true;
                    
                    steps.push({
                        array: arr.slice(),
                        compared: [],
                        swapped: [i, i + 1],
                        sorted: Array.from({ length: n - end - 1 }, function(_, k) { return end + 1 + k; }),
                        message: '🔄 Backward pass: Swapped ' + arr[i] + ' and ' + arr[i + 1]
                    });
                }
            }
            
            start++;
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: n }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    shellSortSteps(arr) {
        const steps = [];
        const n = arr.length;
        
        for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: [],
                message: '📏 Using gap of ' + gap
            });
            
            for (let i = gap; i < n; i++) {
                const temp = arr[i];
                let j;
                
                steps.push({
                    array: arr.slice(),
                    compared: [i],
                    swapped: [],
                    sorted: [],
                    message: '📌 Inserting element ' + temp + ' within gap ' + gap
                });
                
                for (j = i; j >= gap && arr[j - gap] > temp; j -= gap) {
                    arr[j] = arr[j - gap];
                    
                    steps.push({
                        array: arr.slice(),
                        compared: [j, j - gap],
                        swapped: [j],
                        sorted: [],
                        message: '➡️ Shifting element ' + arr[j] + ' to position ' + j
                    });
                }
                
                arr[j] = temp;
                
                if (j !== i) {
                    steps.push({
                        array: arr.slice(),
                        compared: [],
                        swapped: [j],
                        sorted: [],
                        message: '✅ Placed ' + temp + ' at position ' + j
                    });
                }
            }
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: n }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }

    combSortSteps(arr) {
        const steps = [];
        const n = arr.length;
        let gap = n;
        let swapped = true;
        const shrink = 1.3;
        
        while (gap > 1 || swapped) {
            if (gap > 1) {
                gap = Math.floor(gap / shrink);
            }
            
            swapped = false;
            
            steps.push({
                array: arr.slice(),
                compared: [],
                swapped: [],
                sorted: [],
                message: '📏 Using gap of ' + gap
            });
            
            for (let i = 0; i + gap < n; i++) {
                steps.push({
                    array: arr.slice(),
                    compared: [i, i + gap],
                    swapped: [],
                    sorted: [],
                    message: 'Comparing ' + arr[i] + ' and ' + arr[i + gap] + ' at distance ' + gap
                });
                
                if (arr[i] > arr[i + gap]) {
                    const temp = arr[i];
                    arr[i] = arr[i + gap];
                    arr[i + gap] = temp;
                    swapped = true;
                    
                    steps.push({
                        array: arr.slice(),
                        compared: [],
                        swapped: [i, i + gap],
                        sorted: [],
                        message: '🔄 Swapped ' + arr[i] + ' and ' + arr[i + gap]
                    });
                }
            }
        }
        
        steps.push({
            array: arr.slice(),
            compared: [],
            swapped: [],
            sorted: Array.from({ length: n }, function(_, i) { return i; }),
            message: '🎉 Array sorted successfully!'
        });
        
        return steps;
    }
}
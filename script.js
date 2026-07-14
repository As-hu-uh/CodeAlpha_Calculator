/**
 * GlassCalc - Premium Glassmorphic Calculator JavaScript Engine
 * Suitable for CodeAlpha Frontend Internship Submission.
 * 
 * Features:
 * - Robust state machine for calculation logic
 * - Custom math expression parser (safe alternative to eval)
 * - Light and Dark Mode toggle with LocalStorage persistence
 * - Calculation History Drawer (add, delete, select, localStorage sync)
 * - Clipboard Copying capability with dynamic tooltip feedback
 * - Smooth visual micro-animations and accessibility enhancements
 * - Keyboard listeners mapped to physical buttons
 */

document.addEventListener('DOMContentLoaded', () => {
    // === DOM Elements ===
    const displayValueEl = document.getElementById('display-value');
    const expressionEl = document.getElementById('expression');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const historyToggleBtn = document.getElementById('history-toggle');
    const historyDrawerEl = document.getElementById('history-drawer');
    const historyListEl = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    const copyBtn = document.getElementById('copy-btn');
    const copyTooltip = document.getElementById('copy-tooltip');
    const buttons = document.querySelectorAll('.keypad .btn');

    // === Application State ===
    let currentInput = '0';          // The number currently being typed
    let expressionList = [];        // Array of tokens: numbers and operators (e.g., ["12", "+", "5"])
    let hasResult = false;          // True if the display currently shows a calculated result
    let history = JSON.parse(localStorage.getItem('glasscalc_history')) || [];

    // === Initializations ===
    initTheme();
    renderHistory();
    updateDisplay();

    // === Theme Manager (Dark & Light Mode) ===
    function initTheme() {
        const savedTheme = localStorage.getItem('glasscalc_theme') || 'dark';
        if (savedTheme === 'light') {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }
    }

    function toggleTheme() {
        document.body.classList.toggle('light-theme');
        const theme = document.body.classList.contains('light-theme') ? 'light' : 'dark';
        localStorage.setItem('glasscalc_theme', theme);
        
        // Add subtle theme rotation transition vibration
        themeToggleBtn.style.transform = 'rotate(180deg) scale(0.9)';
        setTimeout(() => {
            themeToggleBtn.style.transform = '';
        }, 300);
    }

    themeToggleBtn.addEventListener('click', toggleTheme);

    // === Calculator Screen Renderer ===
    function updateDisplay() {
        // Render the main value (bottom line)
        displayValueEl.textContent = formatNumber(currentInput);
        
        // Dynamic text size scaling to prevent viewport clipping
        const length = displayValueEl.textContent.length;
        if (length > 16) {
            displayValueEl.style.fontSize = '1.3rem';
        } else if (length > 12) {
            displayValueEl.style.fontSize = '1.6rem';
        } else if (length > 9) {
            displayValueEl.style.fontSize = '2rem';
        } else {
            displayValueEl.style.fontSize = '2.3rem';
        }

        // Render the current expression trail (top line)
        // Convert internal math operators (*, /) to user-friendly symbols (×, ÷)
        const expressionHTML = expressionList.map(token => {
            if (token === '*') return '<span class="op-symbol">×</span>';
            if (token === '/') return '<span class="op-symbol">÷</span>';
            if (token === '+') return '<span class="op-symbol">+</span>';
            if (token === '-') return '<span class="op-symbol">−</span>';
            return token;
        }).join(' ');
        
        expressionEl.innerHTML = expressionHTML;
        // Scroll expression screen to the right as it gets long
        expressionEl.scrollLeft = expressionEl.scrollWidth;
    }

    // Helper to format numbers with commas for readability (e.g. 1,000,000)
    // Avoid formatting errors, decimals, or infinite values
    function formatNumber(numStr) {
        if (numStr === 'Error' || numStr.includes('Cannot') || numStr === 'Infinity' || numStr === '-Infinity' || numStr === 'NaN') {
            return numStr;
        }
        
        // Split decimal part to format only the integer part
        const parts = numStr.split('.');
        let integerPart = parts[0];
        const decimalPart = parts.length > 1 ? parts[1] : null;

        // Add commas to integer part
        integerPart = parseFloat(integerPart).toLocaleString('en-US', {
            maximumFractionDigits: 0
        });

        // If parseFloat failed (e.g. just a minus sign or empty) return original
        if (integerPart === 'NaN') {
            return numStr;
        }

        // Reassemble
        if (decimalPart !== null) {
            return integerPart + '.' + decimalPart;
        }
        if (numStr.endsWith('.')) {
            return integerPart + '.';
        }
        return integerPart;
    }

    // === History Logic (localStorage Persisted Drawer) ===
    function toggleHistory() {
        historyDrawerEl.classList.toggle('active');
        // Vibrate history icon slightly
        historyToggleBtn.style.transform = 'scale(0.85)';
        setTimeout(() => {
            historyToggleBtn.style.transform = '';
        }, 150);
    }

    historyToggleBtn.addEventListener('click', toggleHistory);

    function addHistoryItem(expr, result) {
        const item = {
            id: Date.now(),
            expression: expr,
            result: result
        };
        history.unshift(item); // Add to beginning of array
        if (history.length > 30) history.pop(); // Keep max 30 items
        localStorage.setItem('glasscalc_history', JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        historyListEl.innerHTML = '';
        if (history.length === 0) {
            historyListEl.innerHTML = '<div class="empty-history">No calculations yet</div>';
            return;
        }

        history.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'history-item';
            // Store result value to load it back in screen
            itemEl.dataset.result = item.result;
            
            // Format operators for display
            const prettyExpr = item.expression
                .replace(/\*/g, '×')
                .replace(/\//g, '÷')
                .replace(/-/g, '−');

            itemEl.innerHTML = `
                <div class="history-item-exp">${prettyExpr}</div>
                <div class="history-item-res">${formatNumber(item.result)}</div>
            `;

            // Clicking a history item restores the value
            itemEl.addEventListener('click', () => {
                currentInput = item.result;
                expressionList = [];
                hasResult = true;
                updateDisplay();
                toggleHistory(); // Close drawer
            });

            historyListEl.appendChild(itemEl);
        });
    }

    clearHistoryBtn.addEventListener('click', () => {
        history = [];
        localStorage.removeItem('glasscalc_history');
        renderHistory();
    });

    // === Copy to Clipboard Functionality ===
    copyBtn.addEventListener('click', () => {
        // Prevent copying error states
        if (currentInput === 'Error' || currentInput.includes('Cannot')) return;
        
        navigator.clipboard.writeText(currentInput).then(() => {
            copyBtn.classList.add('show-tooltip');
            setTimeout(() => {
                copyBtn.classList.remove('show-tooltip');
            }, 1800);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    });

    // === Core Calculator State Machine and Input Handlers ===

    // 1. Digit / Decimal Input
    function handleDigit(digit) {
        // If result was just calculated, typing a number starts fresh
        if (hasResult) {
            currentInput = digit;
            hasResult = false;
            expressionList = [];
        } else {
            if (currentInput === '0' || currentInput === 'Error' || currentInput.includes('Cannot')) {
                currentInput = digit;
            } else {
                // Limit maximum length of current number to 16 digits to prevent overflow
                if (currentInput.replace(/[^0-9]/g, '').length < 16) {
                    currentInput += digit;
                }
            }
        }
        updateDisplay();
    }

    function handleDecimal() {
        if (hasResult) {
            currentInput = '0.';
            hasResult = false;
            expressionList = [];
        } else {
            // Check if current input already has a decimal point
            if (!currentInput.includes('.')) {
                if (currentInput === 'Error' || currentInput.includes('Cannot')) {
                    currentInput = '0.';
                } else {
                    currentInput += '.';
                }
            }
        }
        updateDisplay();
    }

    // 2. Binary Operators (+, -, *, /)
    function handleOperator(op) {
        if (currentInput === 'Error' || currentInput.includes('Cannot')) return;

        // If the user has just gotten a result, start a new expression with that result
        if (hasResult) {
            expressionList = [currentInput, op];
            currentInput = '0';
            hasResult = false;
        } else {
            // If there's pending input, push it to expressionList
            if (currentInput !== '0' || (expressionList.length === 0 && currentInput === '0') || currentInput === '0.') {
                // If it ends with a decimal point, strip it
                if (currentInput.endsWith('.')) {
                    currentInput = currentInput.slice(0, -1);
                }
                expressionList.push(currentInput);
                expressionList.push(op);
                currentInput = '0';
            } 
            // If no current input, but expressionList has items, user is replacing the last operator
            else if (expressionList.length > 0) {
                const lastToken = expressionList[expressionList.length - 1];
                if (['+', '-', '*', '/'].includes(lastToken)) {
                    expressionList[expressionList.length - 1] = op;
                }
            }
        }
        updateDisplay();
    }

    // 3. Unary Scientific Operators
    function handleSquare() {
        if (currentInput === 'Error' || currentInput.includes('Cannot')) return;
        const val = parseFloat(currentInput);
        if (isNaN(val)) return;

        const result = val * val;
        // Check for overflow/limit values
        if (!isFinite(result)) {
            currentInput = 'Error';
        } else {
            currentInput = sanitizePrecision(result).toString();
        }
        hasResult = false; // Allow further chain calculations
        updateDisplay();
    }

    function handleSqrt() {
        if (currentInput === 'Error' || currentInput.includes('Cannot')) return;
        const val = parseFloat(currentInput);
        if (isNaN(val)) return;

        if (val < 0) {
            currentInput = 'Error'; // Cannot take square root of negative numbers
        } else {
            currentInput = sanitizePrecision(Math.sqrt(val)).toString();
        }
        hasResult = false;
        updateDisplay();
    }

    function handlePercent() {
        if (currentInput === 'Error' || currentInput.includes('Cannot')) return;
        const val = parseFloat(currentInput);
        if (isNaN(val)) return;

        currentInput = sanitizePrecision(val / 100).toString();
        hasResult = false;
        updateDisplay();
    }

    function handleNegate() {
        if (currentInput === 'Error' || currentInput.includes('Cannot')) return;
        
        if (currentInput.startsWith('-')) {
            currentInput = currentInput.slice(1);
        } else if (currentInput !== '0') {
            currentInput = '-' + currentInput;
        }
        updateDisplay();
    }

    // 4. Utility Actions (Clear, Backspace)
    function handleClear() {
        currentInput = '0';
        expressionList = [];
        hasResult = false;
        updateDisplay();
    }

    function handleBackspace() {
        if (hasResult) {
            expressionList = [];
            hasResult = false;
            updateDisplay();
            return;
        }

        if (currentInput === 'Error' || currentInput.includes('Cannot') || currentInput === 'Infinity' || currentInput === 'NaN') {
            currentInput = '0';
        } else if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
            // If it's left with just a negative sign, reset to 0
            if (currentInput === '-') {
                currentInput = '0';
            }
        } else {
            currentInput = '0';
        }
        updateDisplay();
    }

    // 5. Evaluate Expression (=)
    function handleEvaluate() {
        if (currentInput === 'Error' || currentInput.includes('Cannot')) return;

        // Prepare the complete expression list
        let finalTokens = [...expressionList];
        
        // If there is active input, append it
        if (currentInput !== '0' || hasResult || finalTokens.length > 0) {
            if (currentInput.endsWith('.')) {
                currentInput = currentInput.slice(0, -1);
            }
            finalTokens.push(currentInput);
        }

        // If the expression ends with an operator, pop it off
        if (finalTokens.length > 0 && ['+', '-', '*', '/'].includes(finalTokens[finalTokens.length - 1])) {
            finalTokens.pop();
        }

        // If nothing to evaluate, stop
        if (finalTokens.length === 0) return;

        // Perform Calculation
        const resultVal = evaluateTokens(finalTokens);

        // Update display with formatting
        const fullEquationStr = finalTokens.join(' ');
        
        if (resultVal === 'Error: Division by zero') {
            currentInput = 'Cannot divide by zero';
            expressionEl.textContent = fullEquationStr + ' =';
            expressionList = [];
        } else {
            currentInput = sanitizePrecision(resultVal).toString();
            // Show expression history trail on screen
            expressionEl.textContent = fullEquationStr + ' =';
            expressionList = []; // Clear for next run
            
            // Add equation to history
            addHistoryItem(fullEquationStr, currentInput);
        }
        
        hasResult = true;
        updateDisplay();
    }

    // === Precise Math Parser Engine ===
    // Safe evaluation process: processes order of operations manually
    function evaluateTokens(tokens) {
        // Copy tokens array to preserve state
        let tempTokens = tokens.map(t => {
            return ['+', '-', '*', '/'].includes(t) ? t : parseFloat(t);
        });

        // Step 1: Process multiplication (*) and division (/) from left to right
        for (let i = 0; i < tempTokens.length; i++) {
            if (tempTokens[i] === '*' || tempTokens[i] === '/') {
                const op = tempTokens[i];
                const num1 = tempTokens[i - 1];
                const num2 = tempTokens[i + 1];
                
                let val;
                if (op === '*') {
                    val = num1 * num2;
                } else {
                    if (num2 === 0) {
                        return 'Error: Division by zero';
                    }
                    val = num1 / num2;
                }

                // Replace tokens slice [i-1, i, i+1] with calculated value
                tempTokens.splice(i - 1, 3, val);
                i--; // Adjust index since we removed tokens
            }
        }

        // Step 2: Process addition (+) and subtraction (-) from left to right
        let result = tempTokens[0];
        for (let i = 1; i < tempTokens.length; i += 2) {
            const op = tempTokens[i];
            const num2 = tempTokens[i + 1];
            
            if (op === '+') {
                result += num2;
            } else if (op === '-') {
                result -= num2;
            }
        }

        return isNaN(result) ? 'Error' : result;
    }

    // Helper to fix Javascript floating point math issues (e.g. 0.1 + 0.2 = 0.3000000000004)
    function sanitizePrecision(value) {
        if (typeof value === 'string') return value;
        if (!isFinite(value)) return 'Error';
        
        // Precision round to 12 decimal places to avoid floating errors,
        // while stripping off trailing zeroes
        return Math.round(value * 1e12) / 1e12;
    }

    // === Button Mouse Click Router ===
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            const value = btn.dataset.key;

            // Trigger key press visual active scale vibration
            btn.classList.add('pressed');
            setTimeout(() => {
                btn.classList.remove('pressed');
            }, 100);

            // Close history drawer when user resumes typing calculations
            if (historyDrawerEl.classList.contains('active') && action !== 'clear' && action !== 'backspace') {
                historyDrawerEl.classList.remove('active');
            }

            switch (action) {
                case 'digit':
                    handleDigit(value);
                    break;
                case 'decimal':
                    handleDecimal();
                    break;
                case 'operator':
                    handleOperator(value);
                    break;
                case 'square':
                    handleSquare();
                    break;
                case 'sqrt':
                    handleSqrt();
                    break;
                case 'percent':
                    handlePercent();
                    break;
                case 'negate':
                    handleNegate();
                    break;
                case 'clear':
                    handleClear();
                    break;
                case 'backspace':
                    handleBackspace();
                    break;
                case 'equals':
                    handleEvaluate();
                    break;
            }
        });
    });

    // === Accessibility Keyboard Listeners ===
    document.addEventListener('keydown', (e) => {
        let key = e.key;

        // Map Keyboard shortcuts to matching actions
        // Prevent key events while user has focus on a utility button to avoid double triggering
        if (e.target.tagName === 'BUTTON') {
            e.target.blur();
        }

        // Detect Copy shortcut (Ctrl + C)
        if ((e.ctrlKey || e.metaKey) && key.toLowerCase() === 'c') {
            e.preventDefault();
            copyBtn.click();
            return;
        }

        // Map standard key aliases
        if (key === '*') key = '*';
        if (key === '/') key = '/';
        if (key === 'x' || key === 'X') key = '*';
        if (key === 'c' || key === 'C') key = 'Escape';

        // Find the button DOM element with data-key mapping
        const matchingBtn = document.querySelector(`.keypad .btn[data-key="${key}"]`);
        
        if (matchingBtn) {
            e.preventDefault();
            matchingBtn.click(); // Programmatic click triggers logic + visual active state
        } else {
            // Manage custom shortcuts that aren't grid-key matching directly
            const keyLower = key.toLowerCase();
            if (keyLower === 't') {
                e.preventDefault();
                toggleTheme();
            } else if (keyLower === 'h') {
                e.preventDefault();
                toggleHistory();
            } else if (keyLower === 'n') {
                e.preventDefault();
                handleNegate();
            }
        }
    });
});

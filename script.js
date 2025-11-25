document.addEventListener('DOMContentLoaded', () => {
    const historyList = document.getElementById('history-list');

    let currentInput = '';
    let result = '';
    let lastOperation = null;
    let history = []; // To keep track of the operations for Ans button

    // Function to update the display
    const updateDisplay = () => {
        inputDisplay.textContent = currentInput;
        resultDisplay.textContent = result === '' ? '0' : result;
    };

    // Function to update history
    const updateHistory = (expression, result) => {
        const historyItem = document.createElement('li');
        historyItem.textContent = `${expression} = ${result}`;
        historyList.appendChild(historyItem);
        historyList.scrollTop = historyList.scrollHeight; // Scroll to bottom
    };

    // Function to handle number and decimal input
    const handleNumberInput = (value) => {
        if (result !== '' && lastOperation === '=') {
            currentInput = value;
            result = '';
        } else {
            currentInput += value;
        }
        lastOperation = null;
        updateDisplay();
    };

    // Function to handle operator input
    const handleOperatorInput = (operator) => {
        if (currentInput === '' && result !== '') {
            currentInput = result;
        }
        if (currentInput === '') return;

        // Replace last operator if it's an operator
        const lastChar = currentInput[currentInput.length - 1];
        if (['+', '-', '*', '/'].includes(lastChar)) {
            currentInput = currentInput.slice(0, -1) + operator;
        } else {
            currentInput += operator;
        }
        lastOperation = operator;
        updateDisplay();
    };

    // Function to perform calculation
    const calculate = () => {
        if (currentInput === '') return;

        try {
            const expression = currentInput;
            // Evaluate the expression. Using eval is generally unsafe,
            // but for a simple calculator with controlled input, it might be acceptable.
            // For a production app, a custom parser would be safer.
            result = eval(expression.replace(/x\*\*y/g, '**')).toString(); // Handle x^y
            history.push(result);
            updateHistory(expression, result); // Update history display
            currentInput = '';
            lastOperation = '=';
            updateDisplay();
        } catch (error) {
            result = 'Error';
            currentInput = '';
            updateDisplay();
        }
    };

    // Function to handle scientific functions
    const handleScientificFunction = (func) => {
        if (currentInput === '' && result === '') return;

        let value = currentInput === '' ? parseFloat(result) : parseFloat(currentInput);

        if (isNaN(value)) {
            result = 'Error';
            currentInput = '';
            updateDisplay();
            return;
        }

        let tempResult;
        let expression = ''; // To store the expression for history

        switch (func) {
            case 'squareRoot':
                expression = `√(${value})`;
                tempResult = Math.sqrt(value);
                break;
            case 'powerOf2':
                expression = `${value}^2`;
                tempResult = Math.pow(value, 2);
                break;
            case 'powerOf3':
                expression = `${value}^3`;
                tempResult = Math.pow(value, 3);
                break;
            case 'log10':
                expression = `log10(${value})`;
                tempResult = Math.log10(value);
                break;
            case 'ln':
                expression = `ln(${value})`;
                tempResult = Math.log(value);
                break;
            case 'sin':
                expression = `sin(${value})`;
                tempResult = Math.sin(value * (Math.PI / 180)); // Convert to radians
                break;
            case 'cos':
                expression = `cos(${value})`;
                tempResult = Math.cos(value * (Math.PI / 180)); // Convert to radians
                break;
            case 'tan':
                expression = `tan(${value})`;
                tempResult = Math.tan(value * (Math.PI / 180)); // Convert to radians
                break;
            case 'asin':
                expression = `asin(${value})`;
                tempResult = Math.asin(value) * (180 / Math.PI); // Convert to degrees
                break;
            case 'acos':
                expression = `acos(${value})`;
                tempResult = Math.acos(value) * (180 / Math.PI); // Convert to degrees
                break;
            case 'atan':
                expression = `atan(${value})`;
                tempResult = Math.atan(value) * (180 / Math.PI); // Convert to degrees
                break;
            case 'percentage':
                expression = `${value}%`;
                tempResult = value / 100;
                break;
            case 'powerOfY': // This will be handled differently for x^y
                // For x^y, we need two operands. We'll append an operator for it.
                handleOperatorInput('**'); // Using ** for power
                return;
            default:
                return;
        }
        result = tempResult.toString();
        history.push(result);
        updateHistory(expression, result); // Update history display
        currentInput = '';
        lastOperation = '=';
        updateDisplay();
    };


    const historyPanel = document.querySelector('.history-panel');

    // Event listener for button clicks
    buttons.addEventListener('click', (event) => {
        const target = event.target;
        if (!target.tagName === 'BUTTON') return;

        const value = target.textContent;
        const command = target.dataset.command;

        if (command) {
            switch (command) {
                case 'clear':
                    currentInput = '';
                    result = '';
                    lastOperation = null;
                    history = []; // Clear history array
                    historyList.innerHTML = ''; // Clear history display
                    updateDisplay();
                    break;
                case 'backspace':
                    currentInput = currentInput.slice(0, -1);
                    if (currentInput === '') result = ''; // Clear result if input is empty
                    updateDisplay();
                    break;
                case 'equals':
                    calculate();
                    break;
                case 'toggle-history':
                    historyPanel.style.display = historyPanel.style.display === 'none' ? 'block' : 'none';
                    break;
                case 'add':
                case 'minus':
                case 'multiply':
                case 'divide':
                    handleOperatorInput(value);
                    break;
                case 'decimal':
                    if (!currentInput.includes('.')) {
                        handleNumberInput(value);
                    }
                    break;
                case 'Ans':
                    if (history.length > 0) {
                        currentInput += history[history.length - 1];
                        updateDisplay();
                    }
                    break;
                default: // Scientific functions
                    handleScientificFunction(command);
                    break;
            }
        } else if (!isNaN(parseFloat(value)) || value === '.') {
            handleNumberInput(value);
        }
    });

    // Optional: Keyboard input
    document.addEventListener('keydown', (event) => {
        const key = event.key;

        if (!isNaN(parseFloat(key))) { // Numbers 0-9
            handleNumberInput(key);
        } else if (key === '.') {
            handleNumberInput(key);
        } else if (['+', '-'].includes(key)) {
            handleOperatorInput(key);
        } else if (key === '*') {
            handleOperatorInput('*');
        } else if (key === '/') {
            handleOperatorInput('/');
        } else if (key === '^') {
            handleScientificFunction('powerOfY');
        } else if (key === '%') {
            handleScientificFunction('percentage');
        } else if (key.toLowerCase() === 's') {
            handleScientificFunction('sin');
        } else if (key.toLowerCase() === 'c') {
            handleScientificFunction('cos');
        } else if (key.toLowerCase() === 't') {
            handleScientificFunction('tan');
        } else if (key.toLowerCase() === 'r') {
            handleScientificFunction('squareRoot');
        } else if (key.toLowerCase() === 'l') {
            handleScientificFunction('log10');
        } else if (key.toLowerCase() === 'n') {
            handleScientificFunction('ln');
        } else if (key.toLowerCase() === 'a') {
            if (history.length > 0) {
                currentInput += history[history.length - 1];
                updateDisplay();
            }
        } else if (key === 'Enter') {
            calculate();
            event.preventDefault(); // Prevent default Enter key behavior (e.g., form submission)
        } else if (key === 'Backspace') {
            currentInput = currentInput.slice(0, -1);
            if (currentInput === '') result = '';
            updateDisplay();
        } else if (key.toLowerCase() === 'c' || key.toLowerCase() === 'escape') { // 'c' or 'esc' for clear
            currentInput = '';
            result = '';
            lastOperation = null;
            history = []; // Clear history array
            historyList.innerHTML = ''; // Clear history display
            updateDisplay();
        }
        // Could add more for scientific functions if desired, but it gets complex quickly.
    });

    updateDisplay(); // Initial display setup
});

/**
 * ============================================================
 *  Calculus — Modern Calculator  ·  script.js
 * ============================================================
 *  Pure vanilla JS calculator with:
 *    - Addition, subtraction, multiplication, division
 *    - Decimal support
 *    - Percentage calculation
 *    - Backspace / Clear
 *    - Keyboard support
 *    - Input validation & graceful error handling
 *    - Ripple micro-animation
 * ============================================================
 */

(function () {
  'use strict';

  // ── DOM References ──────────────────────────────────────────
  const displayExpression = document.getElementById('expression');
  const displayCurrent    = document.getElementById('current-value');
  const buttonsContainer  = document.querySelector('.buttons');

  // ── Calculator State ────────────────────────────────────────
  let currentInput   = '0';   // what the user is currently typing
  let previousInput  = '';    // stored left-hand operand (string)
  let operator       = null;  // pending operator symbol
  let shouldReset    = false; // true right after pressing = or selecting an operator
  let lastExpression = '';    // expression string shown above the result

  // ── Constants ───────────────────────────────────────────────
  const MAX_DIGITS = 15;
  const OPERATORS  = ['+', '−', '×', '÷'];

  // ============================================================
  //  DISPLAY HELPERS
  // ============================================================

  /**
   * Format a number string for display (add commas, trim trailing
   * zeros only when appropriate, cap length).
   */
  function formatDisplay(value) {
    if (value === 'Error' || value === 'Infinity' || value === '-Infinity') {
      return value;
    }

    // If the user is still typing (may end with '.'), show as-is
    if (value.endsWith('.') || value.endsWith('.0')) {
      return value;
    }

    const num = parseFloat(value);
    if (isNaN(num)) return value;

    // For very large or very small numbers use exponential notation
    if (Math.abs(num) > 1e15 || (Math.abs(num) < 1e-10 && num !== 0)) {
      return num.toExponential(6);
    }

    // Locale-formatted with up to 10 decimal places
    return num.toLocaleString('en-US', { maximumFractionDigits: 10 });
  }

  /** Push current state to the DOM. */
  function updateDisplay() {
    displayExpression.textContent = lastExpression;
    displayCurrent.textContent    = formatDisplay(currentInput);

    // Shrink text if it gets long
    displayCurrent.classList.toggle('shrink', currentInput.length > 10);
    displayCurrent.classList.remove('error');
  }

  /** Show an error message briefly, then reset. */
  function showError(msg) {
    displayCurrent.textContent = msg;
    displayCurrent.classList.add('error');
    currentInput  = '0';
    previousInput = '';
    operator      = null;
    shouldReset   = false;

    // Clear the error after a short delay
    setTimeout(() => {
      lastExpression = '';
      updateDisplay();
    }, 1500);
  }

  // ============================================================
  //  CORE CALCULATOR LOGIC
  // ============================================================

  /** Append a digit or start a new number. */
  function inputNumber(digit) {
    if (shouldReset) {
      currentInput = digit;
      shouldReset  = false;
    } else if (currentInput === '0' && digit !== '0') {
      currentInput = digit;
    } else if (currentInput === '0' && digit === '0') {
      // Don't allow leading zeros like "000"
      return;
    } else {
      if (currentInput.replace(/[^0-9]/g, '').length >= MAX_DIGITS) return;
      currentInput += digit;
    }
    updateDisplay();
  }

  /** Handle decimal point. */
  function inputDecimal() {
    if (shouldReset) {
      currentInput = '0.';
      shouldReset  = false;
      updateDisplay();
      return;
    }
    // Prevent multiple dots
    if (currentInput.includes('.')) return;
    currentInput += '.';
    updateDisplay();
  }

  /** Select an operator (+, −, ×, ÷). */
  function chooseOperator(op) {
    // If there is a pending operation, calculate first (chained ops)
    if (operator && !shouldReset) {
      calculate();
    }

    previousInput  = currentInput;
    operator       = op;
    shouldReset    = true;
    lastExpression = `${formatDisplay(previousInput)} ${op}`;
    updateDisplay();
    highlightActiveOperator(op);
  }

  /** Perform the pending calculation. */
  function calculate() {
    if (!operator || previousInput === '') return;

    const a = parseFloat(previousInput);
    const b = parseFloat(currentInput);
    let result;

    switch (operator) {
      case '+': result = a + b; break;
      case '−': result = a - b; break;
      case '×': result = a * b; break;
      case '÷':
        if (b === 0) {
          showError('Can\'t divide by 0');
          clearHighlightedOperator();
          return;
        }
        result = a / b;
        break;
      default:
        return;
    }

    // Guard against floating-point artefacts (e.g. 0.1 + 0.2)
    result = parseFloat(result.toPrecision(12));

    lastExpression = `${formatDisplay(previousInput)} ${operator} ${formatDisplay(currentInput)} =`;
    currentInput   = String(result);
    operator       = null;
    previousInput  = '';
    shouldReset    = true;

    updateDisplay();
    clearHighlightedOperator();
  }

  /** Calculate percentage of the current value. */
  function applyPercent() {
    if (currentInput === 'Error') return;
    const val = parseFloat(currentInput);
    if (isNaN(val)) return;

    if (operator && previousInput !== '') {
      // e.g. 200 + 10% → 200 + (200 * 0.10)
      const base = parseFloat(previousInput);
      currentInput = String(parseFloat((base * val / 100).toPrecision(12)));
    } else {
      currentInput = String(parseFloat((val / 100).toPrecision(12)));
    }
    updateDisplay();
  }

  /** Delete the last character. */
  function backspace() {
    if (shouldReset || currentInput === 'Error') {
      clearAll();
      return;
    }
    currentInput = currentInput.slice(0, -1) || '0';
    updateDisplay();
  }

  /** Full reset. */
  function clearAll() {
    currentInput   = '0';
    previousInput  = '';
    operator       = null;
    shouldReset    = false;
    lastExpression = '';
    updateDisplay();
    clearHighlightedOperator();
  }

  // ============================================================
  //  OPERATOR BUTTON HIGHLIGHT
  // ============================================================

  function highlightActiveOperator(op) {
    document.querySelectorAll('.btn--operator').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.value === op);
    });
  }

  function clearHighlightedOperator() {
    document.querySelectorAll('.btn--operator').forEach((btn) => {
      btn.classList.remove('active');
    });
  }

  // ============================================================
  //  RIPPLE ANIMATION
  // ============================================================

  function triggerRipple(button, event) {
    const rect = button.getBoundingClientRect();
    let x, y;

    if (event && event.clientX) {
      x = ((event.clientX - rect.left) / rect.width) * 100;
      y = ((event.clientY - rect.top)  / rect.height) * 100;
    } else {
      x = 50;
      y = 50;
    }

    button.style.setProperty('--ripple-x', `${x}%`);
    button.style.setProperty('--ripple-y', `${y}%`);
    button.classList.remove('ripple');

    // Force reflow so the animation re-triggers
    void button.offsetWidth;
    button.classList.add('ripple');

    setTimeout(() => button.classList.remove('ripple'), 500);
  }

  // ============================================================
  //  BUTTON CLICK HANDLER
  // ============================================================

  function handleButton(action, value, event, button) {
    switch (action) {
      case 'number':
        inputNumber(value);
        break;
      case 'decimal':
        inputDecimal();
        break;
      case 'operator':
        chooseOperator(value);
        break;
      case 'calculate':
        calculate();
        break;
      case 'clear':
        clearAll();
        break;
      case 'backspace':
        backspace();
        break;
      case 'percent':
        applyPercent();
        break;
    }

    if (button) triggerRipple(button, event);
  }

  // ── Delegate clicks on the button grid ──────────────────────
  buttonsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    handleButton(btn.dataset.action, btn.dataset.value, e, btn);
  });

  // ============================================================
  //  KEYBOARD SUPPORT
  // ============================================================

  const KEY_MAP = {
    '0': { action: 'number',    value: '0',  id: 'btn-0'        },
    '1': { action: 'number',    value: '1',  id: 'btn-1'        },
    '2': { action: 'number',    value: '2',  id: 'btn-2'        },
    '3': { action: 'number',    value: '3',  id: 'btn-3'        },
    '4': { action: 'number',    value: '4',  id: 'btn-4'        },
    '5': { action: 'number',    value: '5',  id: 'btn-5'        },
    '6': { action: 'number',    value: '6',  id: 'btn-6'        },
    '7': { action: 'number',    value: '7',  id: 'btn-7'        },
    '8': { action: 'number',    value: '8',  id: 'btn-8'        },
    '9': { action: 'number',    value: '9',  id: 'btn-9'        },
    '.': { action: 'decimal',   value: '.', id: 'btn-decimal'  },
    '+': { action: 'operator',  value: '+',  id: 'btn-add'      },
    '-': { action: 'operator',  value: '−',  id: 'btn-subtract' },
    '*': { action: 'operator',  value: '×',  id: 'btn-multiply' },
    '/': { action: 'operator',  value: '÷',  id: 'btn-divide'   },
    '%': { action: 'percent',   value: '%',  id: 'btn-percent'  },
    'Enter':     { action: 'calculate',  value: null, id: 'btn-equals'    },
    '=':         { action: 'calculate',  value: null, id: 'btn-equals'    },
    'Backspace': { action: 'backspace',  value: null, id: 'btn-backspace' },
    'Delete':    { action: 'backspace',  value: null, id: 'btn-backspace' },
    'Escape':    { action: 'clear',      value: null, id: 'btn-clear'     },
  };

  document.addEventListener('keydown', (e) => {
    const mapping = KEY_MAP[e.key];
    if (!mapping) return;

    e.preventDefault();

    const btn = document.getElementById(mapping.id);
    handleButton(mapping.action, mapping.value, null, btn);

    // Visual feedback on the physical button
    if (btn) {
      btn.classList.add('ripple');
      setTimeout(() => btn.classList.remove('ripple'), 300);
    }
  });

  // ============================================================
  //  INITIAL RENDER
  // ============================================================
  updateDisplay();
})();

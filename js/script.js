document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ============================================================
  //  1. THEME SWITCHER
  // ============================================================
  const html = document.documentElement;
  const themeRadios = document.querySelectorAll('input[name="theme"]');

  const setTheme = (theme) => {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('calculator-theme', theme);

    const radio = document.getElementById(theme);
    if (radio) radio.checked = true;
  };

  const getPreferredTheme = () => {
    const saved = localStorage.getItem('calculator-theme');
    if (saved) return saved;

    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'theme-1';
    if (window.matchMedia?.('(prefers-color-scheme: light)').matches) return 'theme-2';
    return 'theme-1';
  };

  // Init theme
  setTheme(getPreferredTheme());

  themeRadios.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) setTheme(e.target.value);
    });
  });

  // ============================================================
  //  2. CALCULATOR ENGINE
  // ============================================================
  const display = document.getElementById('display');
  const keys = document.querySelectorAll('.key');

  // State
  const state = {
    current: '0',
    previous: null,
    operator: null,
    waitingForOperand: false,
    justEvaluated: false,
    error: false,
  };

  // Helpers
  const formatNumber = (str) => {
    if (str === 'Error' || str === '' || str === '-') return str;

    const parts = str.split('.');
    let intPart = parts[0];
    const decPart = parts.length > 1 ? `.${parts[1]}` : '';

    // Batasi panjang integer agar tidak overflow display
    if (intPart.replace('-', '').length > 15) {
      const isNeg = intPart.startsWith('-');
      const num = parseFloat(str);
      if (Number.isNaN(num)) return 'Error';
      // Gunakan notasi ilmiah jika terlalu panjang
      return num.toExponential(6);
    }

    // Tambahkan pemisah ribuan
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return intPart + decPart;
  };

  const updateDisplay = () => {
    display.textContent = state.error ? 'Error' : formatNumber(state.current);
  };

  const resetState = () => {
    state.current = '0';
    state.previous = null;
    state.operator = null;
    state.waitingForOperand = false;
    state.justEvaluated = false;
    state.error = false;
    updateDisplay();
  };

  const calculate = (a, op, b) => {
    const numA = parseFloat(a);
    const numB = parseFloat(b);

    if (Number.isNaN(numA) || Number.isNaN(numB)) return 'Error';

    let result;
    switch (op) {
      case '+':
        result = numA + numB;
        break;
      case '-':
        result = numA - numB;
        break;
      case '×':
        result = numA * numB;
        break;
      case '/':
        if (numB === 0) return 'Error';
        result = numA / numB;
        break;
      default:
        return a;
    }

    // Hindari floating point noise
    const rounded = Math.round(result * 1e10) / 1e10;
    return String(rounded);
  };

  // ============================================================
  //  3. INPUT HANDLERS
  // ============================================================
  const handleDigit = (digit) => {
    if (state.error) {
      resetState();
    }

    if (state.justEvaluated) {
      state.current = '0';
      state.justEvaluated = false;
    }

    if (state.waitingForOperand) {
      state.current = digit;
      state.waitingForOperand = false;
    } else {
      if (state.current === '0' && digit !== '.') {
        state.current = digit;
      } else {
        // Batasi panjang angka (tanpa pemisah)
        const raw = state.current.replace(/,/g, '');
        if (raw.replace('-', '').length < 15) {
          state.current += digit;
        }
      }
    }
    updateDisplay();
  };

  const handleDecimal = () => {
    if (state.error) {
      resetState();
    }

    if (state.justEvaluated) {
      state.current = '0.';
      state.justEvaluated = false;
      state.waitingForOperand = false;
      updateDisplay();
      return;
    }

    if (state.waitingForOperand) {
      state.current = '0.';
      state.waitingForOperand = false;
      updateDisplay();
      return;
    }

    if (!state.current.includes('.')) {
      state.current += '.';
    }
    updateDisplay();
  };

  const handleOperator = (op) => {
    if (state.error) return;

    const currentNum = state.current.replace(/,/g, '');

    if (state.operator && !state.waitingForOperand) {
      const result = calculate(state.previous, state.operator, currentNum);
      if (result === 'Error') {
        state.error = true;
        updateDisplay();
        return;
      }
      state.current = result;
      state.previous = result;
    } else {
      state.previous = currentNum;
    }

    state.operator = op;
    state.waitingForOperand = true;
    state.justEvaluated = false;
    updateDisplay();
  };

  const handleEquals = () => {
    if (state.error) return;

    if (state.operator && state.previous !== null) {
      const currentNum = state.current.replace(/,/g, '');
      const result = calculate(state.previous, state.operator, currentNum);

      if (result === 'Error') {
        state.error = true;
        updateDisplay();
        return;
      }

      state.current = result;
      state.previous = null;
      state.operator = null;
      state.waitingForOperand = true;
      state.justEvaluated = true;
      updateDisplay();
    }
  };

  const handleDelete = () => {
    if (state.error) {
      resetState();
      return;
    }

    if (state.justEvaluated || state.waitingForOperand) return;

    const raw = state.current.replace(/,/g, '');
    if (raw.length > 1) {
      state.current = raw.slice(0, -1);
    } else {
      state.current = '0';
    }
    updateDisplay();
  };

  const handleReset = () => {
    resetState();
  };

  // ============================================================
  //  4. EVENT BINDING
  // ============================================================
  keys.forEach((key) => {
    key.addEventListener('click', () => {
      const value = key.dataset.value;
      const action = key.dataset.action;

      if (value) {
        if (value >= '0' && value <= '9') {
          handleDigit(value);
        } else if (value === '.') {
          handleDecimal();
        } else if (['+', '-', '×', '/'].includes(value)) {
          handleOperator(value);
        }
      } else if (action === 'equals') {
        handleEquals();
      } else if (action === 'delete') {
        handleDelete();
      } else if (action === 'reset') {
        handleReset();
      }
    });
  });

  // ============================================================
  //  5. KEYBOARD SUPPORT
  // ============================================================
  document.addEventListener('keydown', (e) => {
    const key = e.key;

    // Cegah perilaku default untuk tombol yang kita tangani
    if (
      key === 'Enter' ||
      key === '=' ||
      key === 'Escape' ||
      key === 'Backspace' ||
      key === '*' ||
      key === '/'
    ) {
      e.preventDefault();
    }

    if (key >= '0' && key <= '9') {
      handleDigit(key);
    } else if (key === '.') {
      handleDecimal();
    } else if (key === '+') {
      handleOperator('+');
    } else if (key === '-') {
      handleOperator('-');
    } else if (key === '*') {
      handleOperator('×');
    } else if (key === '/') {
      handleOperator('/');
    } else if (key === 'Enter' || key === '=') {
      handleEquals();
    } else if (key === 'Backspace') {
      handleDelete();
    } else if (key === 'Escape') {
      handleReset();
    }
  });

  // ============================================================
  //  6. INITIAL DISPLAY
  // ============================================================
  resetState();
});
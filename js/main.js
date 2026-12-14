/**
 * UI Controller — CALCULADORA PRO
 */
import { calculate, formatResult } from './engine.js';
import { addEntry, getEntries, clearHistory } from './history.js';

const displayExpression = document.getElementById('history');
const displayResult = document.getElementById('result');
const keypad = document.getElementById('keypad');

/** @type {string} */
let currentExpression = '';
/** @type {boolean} */
let justCalculated = false;
/** @type {boolean} */
let hasError = false;

// Layout 4 colunas — todos os botões com função clara
const BUTTONS = [
  { label: 'C', value: 'C', cls: 'btn-clear' },
  { label: '⌫', value: 'Backspace', cls: 'btn-op' },
  { label: '(', value: '(', cls: 'btn-op' },
  { label: ')', value: ')', cls: 'btn-op' },

  { label: 'sin', value: 'sin', cls: 'btn-fn' },
  { label: 'cos', value: 'cos', cls: 'btn-fn' },
  { label: 'tan', value: 'tan', cls: 'btn-fn' },
  { label: '÷', value: '/', cls: 'btn-op' },

  { label: '7', value: '7', cls: 'btn-num' },
  { label: '8', value: '8', cls: 'btn-num' },
  { label: '9', value: '9', cls: 'btn-num' },
  { label: '×', value: '*', cls: 'btn-op' },

  { label: '4', value: '4', cls: 'btn-num' },
  { label: '5', value: '5', cls: 'btn-num' },
  { label: '6', value: '6', cls: 'btn-num' },
  { label: '−', value: '-', cls: 'btn-op' },

  { label: '1', value: '1', cls: 'btn-num' },
  { label: '2', value: '2', cls: 'btn-num' },
  { label: '3', value: '3', cls: 'btn-num' },
  { label: '+', value: '+', cls: 'btn-op' },

  { label: '0', value: '0', cls: 'btn-num' },
  { label: '.', value: '.', cls: 'btn-num' },
  { label: '%', value: '%', cls: 'btn-op' },
  { label: '=', value: '=', cls: 'btn-eq' },

  { label: '√', value: 'sqrt', cls: 'btn-fn' },
  { label: 'log', value: 'log', cls: 'btn-fn' },
  { label: 'ln', value: 'ln', cls: 'btn-fn' },
  { label: '^', value: '^', cls: 'btn-op' },

  { label: 'π', value: 'pi', cls: 'btn-fn' },
  { label: 'e', value: 'e', cls: 'btn-fn' },
  { label: 'abs', value: 'abs', cls: 'btn-fn' },
  { label: 'n!', value: 'fact', cls: 'btn-fn' },
];

const FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'abs', 'cbrt', 'fact',
  'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh',
]);

function buildKeypad() {
  keypad.innerHTML = '';
  BUTTONS.forEach((btn) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = btn.label;
    el.className = btn.cls;
    el.dataset.value = btn.value;
    el.setAttribute('aria-label', labelForAria(btn));
    el.addEventListener('click', () => handleInput(btn.value));
    keypad.appendChild(el);
  });

  // Botão limpar histórico (discreto, abaixo do teclado)
  const histBtn = document.createElement('button');
  histBtn.type = 'button';
  histBtn.textContent = 'Limpar histórico';
  histBtn.className = 'btn-hist';
  histBtn.setAttribute('aria-label', 'Limpar histórico de cálculos');
  histBtn.addEventListener('click', () => handleInput('ClearHist'));
  keypad.parentElement.appendChild(histBtn);
}

function labelForAria(btn) {
  const map = {
    C: 'Limpar tudo',
    Backspace: 'Apagar último caractere',
    ClearHist: 'Limpar histórico',
    '=': 'Calcular',
    sqrt: 'Raiz quadrada',
    pi: 'Constante pi',
    e: 'Constante de Euler',
    fact: 'Fatorial',
    '/': 'Dividir',
    '*': 'Multiplicar',
    '-': 'Subtrair',
    '+': 'Somar',
    '%': 'Resto da divisão',
    '^': 'Potência',
  };
  return map[btn.value] || `Botão ${btn.label}`;
}

/** Fecha parênteses abertos restantes (UX: sin(0 = sin(0)) */
function autoCloseParens(expr) {
  let open = 0;
  for (const ch of expr) {
    if (ch === '(') open++;
    else if (ch === ')') open--;
  }
  if (open <= 0) return expr;
  return expr + ')'.repeat(open);
}

function updateDisplays() {
  displayResult.textContent = currentExpression || '0';
  const entries = getEntries();
  if (entries.length > 0) {
    const last = entries[0];
    displayExpression.textContent = `${last.expression} = ${formatResult(Number(last.result))}`;
  } else {
    displayExpression.textContent = '';
  }
}

function setError(message) {
  hasError = true;
  justCalculated = false;
  currentExpression = '';
  displayResult.textContent = message || 'Erro';
  displayResult.classList.add('error');
}

function clearError() {
  if (hasError) {
    hasError = false;
    displayResult.classList.remove('error');
  }
}

function handleInput(value) {
  clearError();

  if (value === 'C') {
    currentExpression = '';
    justCalculated = false;
    displayResult.textContent = '0';
    return;
  }

  if (value === 'ClearHist') {
    clearHistory();
    updateDisplays();
    return;
  }

  if (value === 'Backspace') {
    if (justCalculated) {
      currentExpression = '';
      justCalculated = false;
    } else {
      currentExpression = currentExpression.slice(0, -1);
    }
    displayResult.textContent = currentExpression || '0';
    return;
  }

  if (value === '=') {
    if (!currentExpression.trim()) return;
    const toEval = autoCloseParens(currentExpression);
    try {
      const result = calculate(toEval);
      const formatted = formatResult(result);
      addEntry(toEval, result);
      displayExpression.textContent = `${toEval} =`;
      displayResult.textContent = formatted;
      currentExpression = formatted;
      justCalculated = true;
    } catch (e) {
      setError(e.message || 'Erro');
    }
    return;
  }

  // Após = : número/constante/função reinicia; operador continua
  if (justCalculated) {
    if (FUNCTIONS.has(value) || value === 'pi' || value === 'e' || /[0-9.]/.test(value)) {
      currentExpression = '';
    }
    justCalculated = false;
  }

  if (FUNCTIONS.has(value)) {
    currentExpression += value + '(';
  } else {
    currentExpression += value;
  }

  displayResult.textContent = currentExpression;
}

document.addEventListener('keydown', (event) => {
  const key = event.key;
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  if (/^[0-9]$/.test(key)) {
    event.preventDefault();
    handleInput(key);
  } else if (['+', '-', '*', '/', '(', ')', '.', '^', '%'].includes(key)) {
    event.preventDefault();
    handleInput(key);
  } else if (key === 'Enter' || key === '=') {
    event.preventDefault();
    handleInput('=');
  } else if (key === 'Escape') {
    event.preventDefault();
    handleInput('C');
  } else if (key === 'Backspace') {
    event.preventDefault();
    handleInput('Backspace');
  }
});

buildKeypad();
updateDisplays();

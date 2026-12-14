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

/**
 * Botões: label (o que aparece no botão), value (token interno),
 * insert (o que vai para o visor — amigável).
 */
const BUTTONS = [
  { label: 'C', value: 'C', insert: null, cls: 'btn-clear' },
  { label: '⌫', value: 'Backspace', insert: null, cls: 'btn-op' },
  { label: '(', value: '(', insert: '(', cls: 'btn-op' },
  { label: ')', value: ')', insert: ')', cls: 'btn-op' },

  { label: 'sin', value: 'sin', insert: 'sin(', cls: 'btn-fn' },
  { label: 'cos', value: 'cos', insert: 'cos(', cls: 'btn-fn' },
  { label: 'tan', value: 'tan', insert: 'tan(', cls: 'btn-fn' },
  { label: '÷', value: '/', insert: '÷', cls: 'btn-op' },

  { label: '7', value: '7', insert: '7', cls: 'btn-num' },
  { label: '8', value: '8', insert: '8', cls: 'btn-num' },
  { label: '9', value: '9', insert: '9', cls: 'btn-num' },
  { label: '×', value: '*', insert: '×', cls: 'btn-op' },

  { label: '4', value: '4', insert: '4', cls: 'btn-num' },
  { label: '5', value: '5', insert: '5', cls: 'btn-num' },
  { label: '6', value: '6', insert: '6', cls: 'btn-num' },
  { label: '−', value: '-', insert: '−', cls: 'btn-op' },

  { label: '1', value: '1', insert: '1', cls: 'btn-num' },
  { label: '2', value: '2', insert: '2', cls: 'btn-num' },
  { label: '3', value: '3', insert: '3', cls: 'btn-num' },
  { label: '+', value: '+', insert: '+', cls: 'btn-op' },

  { label: '0', value: '0', insert: '0', cls: 'btn-num' },
  { label: '.', value: '.', insert: '.', cls: 'btn-num' },
  { label: '%', value: '%', insert: '%', cls: 'btn-op' },
  { label: '=', value: '=', insert: null, cls: 'btn-eq' },

  { label: '√', value: 'sqrt', insert: '√(', cls: 'btn-fn' },
  { label: 'log', value: 'log', insert: 'log(', cls: 'btn-fn' },
  { label: 'ln', value: 'ln', insert: 'ln(', cls: 'btn-fn' },
  { label: '^', value: '^', insert: '^', cls: 'btn-op' },

  { label: 'π', value: 'pi', insert: 'π', cls: 'btn-fn' },
  { label: 'e', value: 'e', insert: 'e', cls: 'btn-fn' },
  { label: 'abs', value: 'abs', insert: 'abs(', cls: 'btn-fn' },
  { label: 'n!', value: 'fact', insert: 'n!(', cls: 'btn-fn' },
];

/** Funções que reiniciam a expressão após um resultado */
const RESTART_VALUES = new Set([
  'sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'abs', 'fact', 'pi', 'e',
]);

/**
 * Converte o texto do visor (símbolos bonitos) para a linguagem do motor.
 * @param {string} expr
 * @returns {string}
 */
function toEngine(expr) {
  return expr
    .replaceAll('√', 'sqrt')
    .replaceAll('n!', 'fact')
    .replaceAll('π', 'pi')
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-'); // minus tipográfico → hífen
}

/** Fecha parênteses abertos restantes */
function autoCloseParens(expr) {
  let open = 0;
  for (const ch of expr) {
    if (ch === '(') open++;
    else if (ch === ')') open--;
  }
  if (open <= 0) return expr;
  return expr + ')'.repeat(open);
}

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
    '%': 'Porcentagem (x% de y)',
    '^': 'Potência',
  };
  return map[btn.value] || `Botão ${btn.label}`;
}

function findButton(value) {
  return BUTTONS.find((b) => b.value === value);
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

/**
 * Apaga com inteligência: remove tokens multi-caractere (√(, n!(, sin(, …)
 */
function smartBackspace(expr) {
  const suffixes = ['n!(', 'sqrt(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', 'abs(', '√('];
  for (const s of suffixes) {
    if (expr.endsWith(s)) return expr.slice(0, -s.length);
  }
  return expr.slice(0, -1);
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
      currentExpression = smartBackspace(currentExpression);
    }
    displayResult.textContent = currentExpression || '0';
    return;
  }

  if (value === '=') {
    if (!currentExpression.trim()) return;
    const pretty = autoCloseParens(currentExpression);
    const engineExpr = toEngine(pretty);
    try {
      const result = calculate(engineExpr);
      const formatted = formatResult(result);
      addEntry(pretty, result);
      displayExpression.textContent = `${pretty} =`;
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
    const isDigitOrDot = /^[0-9.]$/.test(value);
    if (RESTART_VALUES.has(value) || isDigitOrDot) {
      currentExpression = '';
    }
    justCalculated = false;
  }

  const btn = findButton(value);
  if (btn && btn.insert != null) {
    currentExpression += btn.insert;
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
  } else if (key === '+') {
    event.preventDefault();
    handleInput('+');
  } else if (key === '-') {
    event.preventDefault();
    handleInput('-');
  } else if (key === '*') {
    event.preventDefault();
    handleInput('*');
  } else if (key === '/') {
    event.preventDefault();
    handleInput('/');
  } else if (['(', ')', '.', '^', '%'].includes(key)) {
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

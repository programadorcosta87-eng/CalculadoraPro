/**
 * UI Controller — CALCULADORA PRO
 * Formatação ao vivo estilo calculadora BR: 100000 → 100.000 | 0,5
 */
import { calculate, formatResult } from './engine.js';
import { addEntry, getEntries, clearHistory } from './history.js';

const displayExpression = document.getElementById('history');
const displayResult = document.getElementById('result');
const keypad = document.getElementById('keypad');
const displayEl = document.getElementById('display');
const pasteBtn = document.getElementById('paste-btn');

/** @type {string} */
let currentExpression = '';
/** @type {boolean} */
let justCalculated = false;
/** @type {boolean} */
let hasError = false;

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
  { label: ',', value: ',', insert: ',', cls: 'btn-num' },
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

const RESTART_VALUES = new Set([
  'sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'abs', 'fact', 'pi', 'e',
]);

function stripGrouping(numStr) {
  if (numStr.includes(',')) {
    const [intPart, ...rest] = numStr.split(',');
    return intPart.replace(/\./g, '') + ',' + rest.join('');
  }
  return numStr.replace(/\./g, '');
}

function applyGrouping(raw) {
  if (!raw) return '';
  const neg = raw.startsWith('-');
  let s = neg ? raw.slice(1) : raw;
  let intPart;
  let frac = null;
  if (s.includes(',')) {
    const parts = s.split(',');
    intPart = parts[0].replace(/\D/g, '');
    frac = parts.slice(1).join('').replace(/\D/g, '');
  } else {
    intPart = s.replace(/\D/g, '');
  }
  if (intPart === '') intPart = '0';
  intPart = intPart.replace(/^0+(?=\d)/, '');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  let out = frac !== null ? `${grouped},${frac}` : grouped;
  if (neg) out = `-${out}`;
  return out;
}

function trailingNumber(expr) {
  const m = expr.match(/(\d{1,3}(?:\.\d{3})*(?:,\d*)?|\d+(?:,\d*)?)$/);
  if (!m) return null;
  return {
    prefix: expr.slice(0, expr.length - m[0].length),
    number: m[0],
  };
}

function appendDigit(expr, digit) {
  const t = trailingNumber(expr);
  if (!t) return expr + applyGrouping(digit);
  const raw = stripGrouping(t.number) + digit;
  const [intSide, fracSide] = raw.includes(',') ? raw.split(',') : [raw, null];
  if (intSide.replace(/-/g, '').length > 15) return expr;
  if (fracSide !== null && fracSide.length > 10) return expr;
  return t.prefix + applyGrouping(raw);
}

function appendDecimal(expr) {
  const t = trailingNumber(expr);
  if (!t) return expr + '0,';
  const raw = stripGrouping(t.number);
  if (raw.includes(',')) return expr;
  return t.prefix + applyGrouping(raw + ',');
}

function toEngine(expr) {
  return expr
    .replaceAll('√', 'sqrt')
    .replace(/n!\s*\(/g, 'fact(')
    .replaceAll('n!', 'fact')
    .replaceAll('π', 'pi')
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-');
}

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
    ',': 'Vírgula decimal',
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

function smartBackspace(expr) {
  const suffixes = ['n!(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', 'abs(', '√('];
  for (const s of suffixes) {
    if (expr.endsWith(s)) return expr.slice(0, -s.length);
  }
  const t = trailingNumber(expr);
  if (t) {
    const raw = stripGrouping(t.number);
    if (raw.length <= 1) return t.prefix;
    const nextRaw = raw.slice(0, -1);
    if (nextRaw === '' || nextRaw === '-') return t.prefix;
    return t.prefix + applyGrouping(nextRaw);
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

  if (justCalculated) {
    const isDigit = /^[0-9]$/.test(value);
    const isComma = value === ',' || value === '.';
    if (RESTART_VALUES.has(value) || isDigit || isComma) {
      currentExpression = '';
    }
    justCalculated = false;
  }

  if (/^[0-9]$/.test(value)) {
    currentExpression = appendDigit(currentExpression, value);
    displayResult.textContent = currentExpression || '0';
    return;
  }

  if (value === ',' || value === '.') {
    currentExpression = appendDecimal(currentExpression);
    displayResult.textContent = currentExpression || '0';
    return;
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
  if ((event.ctrlKey || event.metaKey) && (key === 'v' || key === 'V')) return;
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
  } else if (key === ',' || key === '.') {
    event.preventDefault();
    handleInput(',');
  } else if (['(', ')', '^', '%'].includes(key)) {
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

let pasteHideTimer = null;

function showPasteButton() {
  if (!pasteBtn) return;
  pasteBtn.hidden = false;
  void pasteBtn.offsetWidth;
  pasteBtn.classList.add('is-visible');
  clearTimeout(pasteHideTimer);
  pasteHideTimer = setTimeout(hidePasteButton, 4000);
}

function hidePasteButton() {
  if (!pasteBtn) return;
  pasteBtn.classList.remove('is-visible');
  clearTimeout(pasteHideTimer);
  pasteHideTimer = setTimeout(() => {
    if (!pasteBtn.classList.contains('is-visible')) pasteBtn.hidden = true;
  }, 200);
}

function formatPastedNumber(raw) {
  let s = String(raw).trim().replace(/\s/g, '').replace(/−/g, '-');
  if (!s) return '';
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  let rawBr = '';
  if (s.includes(',')) {
    const normalized = s.replace(/\./g, '').replace(',', '.');
    if (!Number.isFinite(parseFloat(normalized))) return '';
    const [ip, fp] = normalized.split('.');
    rawBr = ip + (fp != null ? ',' + fp : '');
  } else {
    const dotCount = (s.match(/\./g) || []).length;
    if (dotCount >= 1 && /^\d{1,3}(\.\d{3})+$/.test(s)) {
      rawBr = s.replace(/\./g, '');
    } else if (dotCount === 1) {
      const [a, b] = s.split('.');
      rawBr = `${a.replace(/\D/g, '')},${b.replace(/\D/g, '')}`;
    } else if (/^\d+$/.test(s)) {
      rawBr = s;
    } else {
      return '';
    }
  }
  return (neg ? '−' : '') + applyGrouping(rawBr);
}

function sanitizePaste(text) {
  let s = String(text).trim();
  if (!s) return { kind: 'empty', value: '' };

  const numOnly = s.replace(/\s/g, '');
  if (/^[−\-]?[\d.,]+$/.test(numOnly)) {
    const formatted = formatPastedNumber(numOnly.replace('−', '-'));
    if (formatted) return { kind: 'number', value: formatted };
  }

  s = s
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√\s*\(/g, 'sqrt(')
    .replace(/√/g, 'sqrt(');

  // Inclui ! para fatorial n!
  s = s.replace(/[^0-9+\-*/%^()!.,a-zA-Z\s]/g, '');
  s = s.replace(/\s+/g, '');

  s = s
    .replace(/sqrt/gi, 'sqrt')
    .replace(/fact/gi, 'fact')
    .replace(/abs/gi, 'abs')
    .replace(/log/gi, 'log')
    .replace(/ln/gi, 'ln')
    .replace(/sin/gi, 'sin')
    .replace(/cos/gi, 'cos')
    .replace(/tan/gi, 'tan')
    .replace(/\bpi\b/gi, 'pi');

  s = s
    .replace(/sqrt\(/g, '√(')
    .replace(/fact\(/g, 'n!(')
    .replace(/\bpi\b/g, 'π')
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−');

  if (!s) return { kind: 'empty', value: '' };
  return { kind: 'expression', value: s };
}

function applyPastedText(text) {
  const parsed = sanitizePaste(text);
  if (parsed.kind === 'empty') return false;

  clearError();
  if (justCalculated || !currentExpression || currentExpression === '0') {
    currentExpression = '';
    justCalculated = false;
  }

  if (parsed.kind === 'number') {
    if (!currentExpression || /[+\−×÷%^√(]$/.test(currentExpression)) {
      currentExpression += parsed.value;
    } else {
      currentExpression = parsed.value;
    }
  } else {
    currentExpression = parsed.value;
  }

  displayResult.textContent = currentExpression || '0';
  return true;
}

async function pasteFromClipboard() {
  try {
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      displayResult.textContent = 'Colar indisponível';
      displayResult.classList.add('error');
      setTimeout(() => {
        displayResult.classList.remove('error');
        displayResult.textContent = currentExpression || '0';
      }, 1800);
      return;
    }
    const text = await navigator.clipboard.readText();
    const ok = applyPastedText(text);
    if (ok) hidePasteButton();
  } catch {
    const prev = displayResult.textContent;
    displayResult.textContent = 'Permita colar no navegador';
    displayResult.classList.add('error');
    setTimeout(() => {
      displayResult.classList.remove('error');
      displayResult.textContent = currentExpression || prev || '0';
    }, 1800);
  }
}

if (displayEl) {
  displayEl.addEventListener('click', (e) => {
    if (e.target === pasteBtn) return;
    showPasteButton();
  });
}
if (pasteBtn) {
  pasteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    pasteFromClipboard();
  });
}

document.addEventListener('paste', (event) => {
  const text = event.clipboardData && event.clipboardData.getData('text');
  if (text == null) return;
  event.preventDefault();
  applyPastedText(text);
});

buildKeypad();
updateDisplays();

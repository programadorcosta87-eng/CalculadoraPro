import { calculate } from './engine.js';
import { addEntry, getEntries, clearHistory } from './history.js';

const displayExpression = document.getElementById('history');
const displayResult = document.getElementById('result');
const keypad = document.getElementById('keypad');
const angleToggle = document.getElementById('angle-toggle');
const MAX_EXPRESSION_LENGTH = 1000;

const buttons = [
  { label: 'C', type: 'accent', aria: 'C — limpar expressão' },
  { label: 'DEL', type: 'utility', aria: 'DEL — apagar último caractere' },
  { label: '(', type: 'utility' },
  { label: ')', type: 'utility' },
  { label: '7' }, { label: '8' }, { label: '9' }, { label: '/', type: 'operator' },
  { label: '4' }, { label: '5' }, { label: '6' }, { label: '*', type: 'operator' },
  { label: '1' }, { label: '2' }, { label: '3' }, { label: '-', type: 'operator' },
  { label: '0' }, { label: '.' }, { label: '=', type: 'equals' }, { label: '+', type: 'operator' },
  { label: '%', type: 'operator' }, { label: '^', type: 'operator' }, { label: 'ANS', type: 'utility' }, { label: 'sqrt', type: 'utility' }, { label: 'cbrt', type: 'utility' },
  { label: 'sin', type: 'utility' }, { label: 'cos', type: 'utility' }, { label: 'tan', type: 'utility' }, { label: 'asin', type: 'utility' },
  { label: 'acos', type: 'utility' }, { label: 'atan', type: 'utility' }, { label: 'log', type: 'utility' }, { label: 'ln', type: 'utility' },
  { label: 'abs', type: 'utility' }, { label: 'fact', type: 'utility' }, { label: 'sinh', type: 'utility' }, { label: 'cosh', type: 'utility' },
  { label: 'tanh', type: 'utility' }, { label: 'pi', type: 'utility' }, { label: 'e', type: 'utility' },
  { label: 'Clear Hist', type: 'utility wide-label', aria: 'Clear Hist — limpar histórico' }
];

const FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'sinh', 'cosh', 'tanh', 'log', 'ln', 'sqrt',
  'cbrt', 'abs', 'fact'
]);

let currentExpression = '';
let justCalculated = false;
let angleMode = 'RAD';
let lastAnswer = 0;

function updateAngleMode() {
  angleToggle.textContent = angleMode;
  angleToggle.setAttribute('aria-label', `Alternar unidade angular; modo atual: ${angleMode === 'RAD' ? 'radianos' : 'graus'}`);
  angleToggle.setAttribute('aria-pressed', String(angleMode === 'DEG'));
}

function renderResult(value) {
  displayResult.textContent = String(value);
  const length = displayResult.textContent.length;
  displayResult.classList.toggle('result--compact', length > 48);
  displayResult.classList.toggle('result--small', length > 28 && length <= 48);
  displayResult.classList.toggle('result--medium', length > 16 && length <= 28);
}

function renderExpression() {
  renderResult(currentExpression || '0');
}

function updateHistoryDisplay() {
  const entries = getEntries();
  displayExpression.textContent = entries.length
    ? `${entries[0].expression} = ${entries[0].result}`
    : '';
}

function clearExpression() {
  currentExpression = '';
  justCalculated = false;
  renderExpression();
}

function appendInput(value) {
  const isFunction = FUNCTIONS.has(value);
  const startsNewExpression = /^[0-9.]$/.test(value) || isFunction || value === 'pi' || value === 'e' || value === '(';

  // Após um resultado, números, constantes, funções e "(" iniciam uma nova conta.
  // Operadores continuam permitindo encadear o resultado anterior.
  if (justCalculated && startsNewExpression) currentExpression = '';

  // Impede que um mesmo número receba mais de um separador decimal.
  // A verificação é limitada ao literal numérico no fim da expressão.
  if (value === '.') {
    const trailingNumber = currentExpression.match(/[0-9.]+$/)?.[0] ?? '';
    if (trailingNumber.includes('.')) return;
  }

  const previousIsValue = /(?:\d|\)|pi|e)$/.test(currentExpression);
  const previousEndsWithDigit = /\d$/.test(currentExpression);
  const implicitMultiply = previousIsValue && startsNewExpression &&
    (!previousEndsWithDigit || isFunction || value === 'pi' || value === 'e' || value === '(');

  let addition = (implicitMultiply ? '*' : '') + (isFunction ? value + '(' : value);
  const previousCharacter = currentExpression.slice(-1);
  const needsLeadingZero = !currentExpression || ['+', '-', '*', '/', '%', '^', '('].includes(previousCharacter);
  if (value === '.' && (implicitMultiply || needsLeadingZero)) {
    addition = (implicitMultiply ? '*0.' : '0.');
  }

  if (currentExpression.length + addition.length > MAX_EXPRESSION_LENGTH) {
    renderResult('Limite de expressão atingido');
    return;
  }

  justCalculated = false;
  currentExpression += addition;
  renderExpression();
}

function handleInput(value) {
  if (value === 'C') {
    clearExpression();
    return;
  }
  if (value === 'DEL') {
    currentExpression = currentExpression.slice(0, -1);
    justCalculated = false;
    renderExpression();
    return;
  }
  if (value === 'ANS') {
    if (justCalculated) currentExpression = '';
    const literal = `(${String(lastAnswer)})`;
    const previousIsValue = /(?:[0-9]|\)|pi|e)$/.test(currentExpression);
    const addition = (previousIsValue ? '*' : '') + literal;
    if (currentExpression.length + addition.length > MAX_EXPRESSION_LENGTH) {
      renderResult('Limite de expressão atingido');
      return;
    }
    currentExpression += addition;
    justCalculated = false;
    renderExpression();
    return;
  }
  if (value === 'Clear Hist') {
    clearHistory();
    updateHistoryDisplay();
    return;
  }
  if (value === '=') {
    try {
      const result = calculate(currentExpression, { angleMode });
      lastAnswer = result;
      addEntry(currentExpression, result);
      currentExpression = String(result);
      justCalculated = true;
      renderExpression();
      updateHistoryDisplay();
    } catch (error) {
      renderResult(error instanceof Error ? error.message : 'Expressão inválida');
      currentExpression = '';
      justCalculated = false;
    }
    return;
  }
  appendInput(value);
}

for (const item of buttons) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = item.label;
  button.setAttribute('aria-label', item.aria || item.label);
  if (item.type) item.type.split(' ').forEach((className) => button.classList.add(className));
  button.addEventListener('click', () => handleInput(item.label));
  keypad.appendChild(button);
}

angleToggle.addEventListener('click', () => {
  angleMode = angleMode === 'RAD' ? 'DEG' : 'RAD';
  updateAngleMode();
});

document.addEventListener('keydown', (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;

  const { key } = event;
  if (/^[0-9]$/.test(key) || ['+', '-', '*', '/', '(', ')', '.', '%', '^'].includes(key)) {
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
    handleInput('DEL');
  }
});

renderResult('0');
updateAngleMode();
updateHistoryDisplay();

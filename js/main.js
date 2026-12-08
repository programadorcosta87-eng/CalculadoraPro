import { calculate } from './engine.js';
import { addEntry, getEntries, clearHistory } from './history.js';

const displayExpression = document.getElementById('history');
const displayResult = document.getElementById('result');
const keypad = document.getElementById('keypad');
const MAX_EXPRESSION_LENGTH = 1000;

const buttons = [
  { label: 'C', type: 'accent', action: 'clear', aria: 'Limpar expressão' },
  { label: 'DEL', type: 'utility', action: 'delete', aria: 'Apagar último caractere' },
  { label: '(', type: 'utility' },
  { label: ')', type: 'utility' },
  { label: '7' }, { label: '8' }, { label: '9' }, { label: '/', type: 'operator' },
  { label: '4' }, { label: '5' }, { label: '6' }, { label: '*', type: 'operator' },
  { label: '1' }, { label: '2' }, { label: '3' }, { label: '-', type: 'operator' },
  { label: '0' }, { label: '.' }, { label: '=', type: 'equals', action: 'equals' }, { label: '+', type: 'operator' },
  { label: '%', type: 'operator' }, { label: '^', type: 'operator' }, { label: 'sqrt', type: 'utility' }, { label: 'pi', type: 'utility' },
  { label: 'sin', type: 'utility' }, { label: 'cos', type: 'utility' }, { label: 'tan', type: 'utility' }, { label: 'log', type: 'utility' },
  { label: 'ln', type: 'utility' }, { label: 'abs', type: 'utility' }, { label: 'cbrt', type: 'utility' }, { label: 'fact', type: 'utility' },
  { label: 'Clear Hist', type: 'utility wide-label', action: 'clear-history', aria: 'Limpar histórico' }
];

let currentExpression = '';
let justCalculated = false;

function renderResult(value) {
  displayResult.textContent = String(value);
  const length = displayResult.textContent.length;
  displayResult.style.fontSize = length > 48
    ? 'clamp(.72rem, 3.2vw, 1rem)'
    : length > 28
      ? 'clamp(.9rem, 4vw, 1.25rem)'
      : length > 16
        ? 'clamp(1.1rem, 5.2vw, 1.65rem)'
        : 'clamp(1.35rem, 7vw, 2.35rem)';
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
  displayExpression.textContent = '';
}

function appendInput(value) {
  if (currentExpression.length >= MAX_EXPRESSION_LENGTH) {
    renderResult('Limite atingido');
    return;
  }

  const isFunction = ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'abs', 'cbrt', 'fact'].includes(value);
  if (justCalculated && (/^[0-9.]$/.test(value) || isFunction || value === 'pi')) {
    currentExpression = '';
  }
  justCalculated = false;
  currentExpression += isFunction ? value + '(' : value;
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
  if (value === 'Clear Hist') {
    clearHistory();
    updateHistoryDisplay();
    return;
  }
  if (value === '=') {
    try {
      const result = calculate(currentExpression);
      const resultText = String(result);
      addEntry(currentExpression, result);
      currentExpression = resultText;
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

buttons.forEach((item) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = item.label;
  button.setAttribute('aria-label', item.aria || item.label);
  if (item.type) item.type.split(' ').forEach((className) => button.classList.add(className));
  button.addEventListener('click', () => handleInput(item.label));
  keypad.appendChild(button);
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
updateHistoryDisplay();

import { calculate } from './engine.js';
import { addEntry, getEntries, clearHistory } from './history.js';

const displayExpression = document.getElementById('history');
const displayResult = document.getElementById('result');
const keypad = document.getElementById('keypad');

// Botões conforme especificação original (Funcionalidades Básicas + Científicas)
const buttons = [
  { label: 'C', type: 'accent' }, { label: '(', type: 'normal' }, { label: ')', type: 'normal' }, { label: '/', type: 'normal' },
  { label: '7', type: 'normal' }, { label: '8', type: 'normal' }, { label: '9', type: 'normal' }, { label: '*', type: 'normal' },
  { label: '4', type: 'normal' }, { label: '5', type: 'normal' }, { label: '6', type: 'normal' }, { label: '-', type: 'normal' },
  { label: '1', type: 'normal' }, { label: '2', type: 'normal' }, { label: '3', type: 'normal' }, { label: '+', type: 'normal' },
  { label: '0', type: 'normal' }, { label: '.', type: 'normal' }, { label: '=', type: 'accent' }, { label: 'sqrt', type: 'normal' },
  { label: 'sin', type: 'normal' }, { label: 'cos', type: 'normal' }, { label: 'tan', type: 'normal' }, { label: '^', type: 'normal' },
  { label: 'log', type: 'normal' }, { label: 'ln', type: 'normal' }, { label: 'pi', type: 'normal' }, { label: 'Clear Hist', type: 'normal' }
];

buttons.forEach(btn => {
  const button = document.createElement('button');
  button.textContent = btn.label;
  button.setAttribute('aria-label', `Botão ${btn.label}`);
  button.onclick = () => handleInput(btn.label);
  if (btn.type === 'accent') button.classList.add('accent');
  keypad.appendChild(button);
});

let currentExpression = '';

// Teclado físico
document.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLElement && event.target.isContentEditable) return;
  const key = event.key;
  if (/[0-9]/.test(key) || ['+', '-', '*', '/', '(', ')', '.', '%', '^'].includes(key)) {
    handleInput(key);
  } else if (key === 'Enter') {
    event.preventDefault();
    handleInput('=');
  } else if (key === 'Escape') {
    handleInput('C');
  } else if (key === 'Backspace') {
    event.preventDefault();
    currentExpression = currentExpression.slice(0, -1);
    displayResult.textContent = currentExpression || '0';
  }
});

function updateHistoryDisplay() {
  const entries = getEntries();
  if (entries.length > 0) {
    displayExpression.textContent = `${entries[0].expression} = ${entries[0].result}`;
  } else {
    displayExpression.textContent = '';
  }
}

function handleInput(value) {
  if (value === 'C') {
    currentExpression = '';
    displayResult.textContent = '0';
    displayExpression.textContent = '';
  } else if (value === 'Clear Hist') {
    clearHistory();
    updateHistoryDisplay();
  } else if (value === '=') {
    try {
      const result = calculate(currentExpression);
      displayResult.textContent = result.toString();
      addEntry(currentExpression, result);
      updateHistoryDisplay();
      currentExpression = result.toString();
    } catch (e) {
      displayResult.textContent = 'Erro';
      currentExpression = '';
    }
  } else {
    // Se for função, adicionar parêntese para facilitar
    if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'abs', 'cbrt', 'fact'].includes(value)) {
      currentExpression += value + '(';
      displayResult.textContent = currentExpression;
    } else {
      currentExpression += value;
      displayResult.textContent = currentExpression;
    }
  }
}

// Inicializar histórico
updateHistoryDisplay();

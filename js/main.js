import { calculate } from './engine.js';
import { addEntry, getEntries, clearHistory, removeHistoryEntry } from './history.js';

const displayExpression = document.getElementById('history');
const displayResult = document.getElementById('result');
const keypad = document.getElementById('keypad');
const angleToggle = document.getElementById('angle-toggle');
const memoryStatus = document.getElementById('memory-status');
const historyToggle = document.getElementById('history-toggle');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const historyEmpty = document.getElementById('history-empty');
const copyExpressionButton = document.getElementById('copy-expression');
const copyResultButton = document.getElementById('copy-result');
const copyStatus = document.getElementById('copy-status');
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
  { label: '%', type: 'operator' }, { label: '^', type: 'operator' }, { label: 'ANS', type: 'utility' }, { label: 'MC', type: 'memory-key' },
  { label: 'MR', type: 'memory-key' }, { label: 'M+', type: 'memory-key' }, { label: 'M-', type: 'memory-key' },
  { label: 'sqrt', type: 'utility' }, { label: 'cbrt', type: 'utility' },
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
let memoryValue = 0;
let hasMemory = false;
let hasLastAnswer = false;
let lastExpression = '';

function updateAngleMode() {
  angleToggle.textContent = angleMode;
  angleToggle.setAttribute('aria-label', `Alternar unidade angular; modo atual: ${angleMode === 'RAD' ? 'radianos' : 'graus'}`);
  angleToggle.setAttribute('aria-pressed', String(angleMode === 'DEG'));
}

function updateMemoryStatus() {
  memoryStatus.textContent = hasMemory ? 'M' : '';
  memoryStatus.setAttribute('aria-label', hasMemory ? 'Memória armazenada' : 'Memória vazia');
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return String(value);
  if (Object.is(value, -0) || value === 0) return '0';
  // Exibe até 15 algarismos significativos, sem expor ruído binário do IEEE 754.
  return String(Number(value.toPrecision(15)));
}

function renderResult(value) {
  displayResult.textContent = typeof value === 'number' ? formatNumber(value) : String(value);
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
  displayExpression.textContent = entries.length ? `${entries[0].expression} = ${formatNumber(entries[0].result)}` : '';
  historyToggle.textContent = `Histórico (${entries.length})`;
  historyToggle.setAttribute('aria-label', `Histórico: ${entries.length} cálculos salvos`);
  historyEmpty.hidden = entries.length > 0;
  historyList.replaceChildren();
  entries.forEach((entry, index) => {
    const item = document.createElement('li');
    item.classList.add('history-item');
    const recall = document.createElement('button');
    recall.type = 'button';
    recall.classList.add('history-recall');
    recall.textContent = `${entry.expression} = ${formatNumber(entry.result)}`;
    recall.setAttribute('aria-label', `Reutilizar cálculo: ${entry.expression} = ${formatNumber(entry.result)}`);
    recall.addEventListener('click', () => {
      currentExpression = entry.expression;
      justCalculated = false;
      renderExpression();
      historyPanel.hidden = true;
      historyToggle.setAttribute('aria-expanded', 'false');
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.classList.add('history-delete');
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Excluir cálculo: ${entry.expression} = ${formatNumber(entry.result)}`);
    remove.addEventListener('click', () => {
      if (removeHistoryEntry(index)) {
        updateHistoryDisplay();
        copyStatus.textContent = 'Cálculo removido do histórico.';
      } else {
        copyStatus.textContent = 'Não foi possível remover o cálculo. O armazenamento do navegador pode estar indisponível.';
      }
    });
    item.appendChild(recall);
    item.appendChild(remove);
    historyList.appendChild(item);
  });
}

async function copyToClipboard(value, description) {
  if (!value) {
    copyStatus.textContent = `Não há ${description} para copiar.`;
    return;
  }
  if (!globalThis.isSecureContext || !navigator.clipboard?.writeText) {
    copyStatus.textContent = 'Cópia indisponível neste navegador ou contexto.';
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    copyStatus.textContent = `${description} copiado.`;
  } catch {
    copyStatus.textContent = 'Não foi possível copiar. Verifique a permissão do navegador.';
  }
}

copyExpressionButton.addEventListener('click', () => {
  const expression = justCalculated && hasLastAnswer ? lastExpression : currentExpression;
  copyToClipboard(expression, 'Expressão');
});
copyResultButton.addEventListener('click', () => {
  copyToClipboard(hasLastAnswer ? formatNumber(lastAnswer) : '', 'Resultado');
});

function clearExpression() {
  currentExpression = '';
  justCalculated = false;
  renderExpression();
}

function appendInput(value) {
  const isFunction = FUNCTIONS.has(value);
  const startsNewExpression = /^[0-9.]$/.test(value) || isFunction || value === 'pi' || value === 'e' || value === '(';

  if (justCalculated && startsNewExpression) currentExpression = '';

  if (value === '.') {
    const trailingNumber = currentExpression.match(/[0-9.]+$/)?.[0] ?? '';
    if (trailingNumber.includes('.')) return;
  }

  const previousIsValue = /(?:\d|\)|pi|e|%)$/.test(currentExpression);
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

function appendStoredValue(value) {
  if (justCalculated) currentExpression = '';
  const literal = `(${String(value)})`;
  const previousIsValue = /(?:[0-9]|\)|pi|e|%)$/.test(currentExpression);
  const addition = (previousIsValue ? '*' : '') + literal;
  if (currentExpression.length + addition.length > MAX_EXPRESSION_LENGTH) {
    renderResult('Limite de expressão atingido');
    return;
  }
  currentExpression += addition;
  justCalculated = false;
  renderExpression();
}

function handleMemoryAction(action) {
  if (action === 'MC') {
    memoryValue = 0;
    hasMemory = false;
    updateMemoryStatus();
    return;
  }
  if (action === 'MR') {
    if (!hasMemory) {
      renderResult('Memória vazia');
      return;
    }
    appendStoredValue(memoryValue);
    return;
  }

  let value = lastAnswer;
  if (currentExpression && !justCalculated) {
    try {
      value = calculate(currentExpression, { angleMode });
    } catch (error) {
      renderResult(error instanceof Error ? error.message : 'Expressão inválida');
      return;
    }
  }
  const nextMemoryValue = hasMemory
    ? memoryValue + (action === 'M+' ? value : -value)
    : (action === 'M+' ? value : -value);
  if (!Number.isFinite(nextMemoryValue)) {
    renderResult('Valor de memória fora dos limites');
    return;
  }
  memoryValue = nextMemoryValue;
  hasMemory = true;
  updateMemoryStatus();
}

function handleInput(value) {
  if (['MC', 'MR', 'M+', 'M-'].includes(value)) {
    handleMemoryAction(value);
    return;
  }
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
    if (!hasLastAnswer) {
      copyStatus.textContent = 'Nenhum resultado anterior para reutilizar.';
      return;
    }
    appendStoredValue(lastAnswer);
    return;
  }
  if (value === 'Clear Hist') {
    if (clearHistory()) {
      updateHistoryDisplay();
      copyStatus.textContent = 'Histórico apagado.';
    } else {
      copyStatus.textContent = 'Não foi possível apagar o histórico. O armazenamento do navegador pode estar indisponível.';
    }
    return;
  }
  if (value === '=') {
    try {
      const result = calculate(currentExpression, { angleMode });
      lastExpression = currentExpression;
      lastAnswer = result;
      hasLastAnswer = true;
      const historySaved = addEntry(currentExpression, result);
      currentExpression = String(result);
      justCalculated = true;
      renderResult(result);
      updateHistoryDisplay();
      if (!historySaved) {
        copyStatus.textContent = 'Cálculo concluído; não foi possível salvar no histórico deste navegador.';
      }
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

historyToggle.addEventListener('click', () => {
  const opening = historyPanel.hidden;
  historyPanel.hidden = !opening;
  historyToggle.setAttribute('aria-expanded', String(opening));
});

angleToggle.addEventListener('click', () => {
  angleMode = angleMode === 'RAD' ? 'DEG' : 'RAD';
  updateAngleMode();
});

document.addEventListener('keydown', (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A', 'SUMMARY'].includes(target.tagName)
  )) return;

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
updateMemoryStatus();
updateHistoryDisplay();

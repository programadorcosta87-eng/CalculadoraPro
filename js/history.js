/**
 * Módulo de histórico da CALCULADORA PRO.
 * Responsável por gerenciar o armazenamento persistente local com validação.
 */

const STORAGE_KEY = 'calc_history';
const MAX_HISTORY = 10;

/**
 * Salva um item no histórico com validação.
 * @param {Object} item
 */
export function saveHistory(item) {
  if (!isValidHistoryItem(item)) return;

  const history = getHistory();
  history.unshift(item);
  if (history.length > MAX_HISTORY) {
    history.pop();
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Falha ao salvar no LocalStorage', e);
  }
}

/**
 * Recupera e valida o histórico do LocalStorage.
 * @returns {Array}
 */
export function getHistory() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const history = JSON.parse(stored);
    if (!Array.isArray(history)) return [];

    // Validação rigorosa de cada item recuperado
    return history.filter(isValidHistoryItem).slice(0, MAX_HISTORY);
  } catch (e) {
    console.error('Erro ao recuperar histórico', e);
    return [];
  }
}

/**
 * Valida o esquema de um item de histórico.
 * @param {Object} item
 * @returns {boolean}
 */
function isValidHistoryItem(item) {
  return (
    item &&
    typeof item.expression === 'string' &&
    item.expression.length <= 1000 &&
    typeof item.result === 'number' &&
    Number.isFinite(item.result) &&
    typeof item.timestamp === 'number' &&
    Number.isFinite(item.timestamp)
  );
}

export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Falha ao limpar o histórico', e);
  }
}

/**
 * Atalhos para compatibilidade com o main.js
 */
export function addEntry(expression, result) {
  saveHistory({
    expression: String(expression),
    result: Number(result),
    timestamp: Date.now()
  });
}

export function getEntries() {
  return getHistory();
}

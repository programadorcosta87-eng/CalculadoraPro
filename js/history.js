/**
 * Módulo de histórico da CALCULADORA PRO.
 * Persistência local com validação rigorosa.
 */

const STORAGE_KEY = 'calc_pro_history_v1';
const MAX_HISTORY = 20;

function isValidHistoryItem(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.expression === 'string' &&
    item.expression.length > 0 &&
    item.expression.length <= 1000 &&
    (typeof item.result === 'number' || typeof item.result === 'string') &&
    typeof item.timestamp === 'number'
  );
}

/**
 * @returns {Array<{expression: string, result: number|string, timestamp: number}>}
 */
export function getHistory() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const history = JSON.parse(stored);
    if (!Array.isArray(history)) return [];
    return history.filter(isValidHistoryItem).slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

/**
 * @param {{expression: string, result: number|string, timestamp?: number}} item
 */
export function saveHistory(item) {
  if (!isValidHistoryItem({ ...item, timestamp: item.timestamp ?? Date.now() })) return;

  const history = getHistory();
  history.unshift({
    expression: String(item.expression),
    result: item.result,
    timestamp: item.timestamp ?? Date.now(),
  });
  if (history.length > MAX_HISTORY) history.length = MAX_HISTORY;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.warn('Não foi possível salvar o histórico:', e);
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/** Atalhos usados pelo main.js */
export function addEntry(expression, result) {
  saveHistory({
    expression: String(expression),
    result: typeof result === 'number' ? result : Number(result),
    timestamp: Date.now(),
  });
}

export function getEntries() {
  return getHistory();
}

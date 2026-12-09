/** Histórico local validado da Calculadora Pro. */
const STORAGE_KEY = 'calc_history';
const MAX_HISTORY = 10;

function isValidHistoryItem(item) {
  return Boolean(item && typeof item.expression === "string" && item.expression.length <= 1000 && typeof item.result === "number" && Number.isFinite(item.result) && typeof item.timestamp === "number" && Number.isFinite(item.timestamp));
}

export function getHistory() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const history = JSON.parse(stored);
    if (!Array.isArray(history)) return [];
    return history.filter(isValidHistoryItem).slice(0, MAX_HISTORY);
  } catch { return []; }
}

function persist(history) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, MAX_HISTORY))); return true; }
  catch { return false; }
}

export function saveHistory(item) {
  if (!isValidHistoryItem(item)) return false;
  const history = getHistory();
  history.unshift(item);
  return persist(history);
}

export function removeHistoryEntry(index) {
  const history = getHistory();
  if (!Number.isInteger(index) || index < 0 || index >= history.length) return false;
  history.splice(index, 1);
  return persist(history);
}

export function clearHistory() {
  try { localStorage.removeItem(STORAGE_KEY); return true; }
  catch { return false; }
}

export function addEntry(expression, result) {
  return saveHistory({ expression: String(expression), result: Number(result), timestamp: Date.now() });
}

export function getEntries() { return getHistory(); }

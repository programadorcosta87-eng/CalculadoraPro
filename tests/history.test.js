import test from 'node:test';
import assert from 'node:assert/strict';
import { addEntry, getEntries, clearHistory, saveHistory } from '../js/history.js';

function createStorage() {
  const data = new Map();
  return {
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); },
    removeItem(key) { data.delete(key); },
  };
}

test('histórico salva, recupera e limita entradas', () => {
  globalThis.localStorage = createStorage();
  clearHistory();
  addEntry('1+1', 2);
  assert.equal(getEntries().length, 1);
  assert.equal(getEntries()[0].expression, '1+1');
  assert.equal(getEntries()[0].result, 2);
  for (let i = 0; i < 12; i++) addEntry(String(i), i);
  assert.equal(getEntries().length, 10);
  assert.equal(getEntries()[0].expression, '11');
});

test('histórico rejeita registros inválidos e limpa corretamente', () => {
  globalThis.localStorage = createStorage();
  saveHistory({ expression: 'bad', result: Infinity, timestamp: Date.now() });
  assert.equal(getEntries().length, 0);
  addEntry('3*3', 9);
  clearHistory();
  assert.deepEqual(getEntries(), []);
});

test('armazenamento indisponível não derruba a aplicação', () => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('storage blocked'); },
  });
  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    assert.doesNotThrow(() => getEntries());
    assert.doesNotThrow(() => clearHistory());
    assert.doesNotThrow(() => addEntry('4+4', 8));
  } finally {
    console.error = originalConsoleError;
    delete globalThis.localStorage;
  }
});

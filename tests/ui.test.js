import test from 'node:test';
import assert from 'node:assert/strict';

class FakeElement {
  constructor(tagName = 'DIV') {
    this.tagName = tagName;
    this.children = [];
    this.listeners = {};
    this.attributes = {};
    this.textContent = '';
    this.classList = {
      values: new Set(),
      add: (name) => this.classList.values.add(name),
      toggle: (name, force) => {
        if (force) this.classList.values.add(name);
        else this.classList.values.delete(name);
      },
    };
  }
  appendChild(child) { this.children.push(child); return child; }
  replaceChildren(...children) { this.children = children; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  setAttribute(name, value) { this.attributes[name] = value; }
}

const elements = {
  history: new FakeElement(),
  result: new FakeElement(),
  keypad: new FakeElement('SECTION'),
  'angle-toggle': new FakeElement('BUTTON'),
  'memory-status': new FakeElement(),
  'history-toggle': new FakeElement('BUTTON'),
  'history-panel': new FakeElement('SECTION'),
  'history-list': new FakeElement('OL'),
  'history-empty': new FakeElement('P'),
  'copy-expression': new FakeElement('BUTTON'),
  'copy-result': new FakeElement('BUTTON'),
  'copy-status': new FakeElement('P'),
};
elements['history-panel'].hidden = true;
const documentListeners = {};
globalThis.HTMLElement = FakeElement;
globalThis.document = {
  getElementById(id) { return elements[id] ?? null; },
  createElement(tag) { return new FakeElement(tag.toUpperCase()); },
  addEventListener(name, callback) { documentListeners[name] = callback; },
};
const storage = new Map();
globalThis.localStorage = {
  getItem(key) { return storage.get(key) ?? null; },
  setItem(key, value) { storage.set(key, String(value)); },
  removeItem(key) { storage.delete(key); },
};
const copied = [];
Object.defineProperty(globalThis, 'isSecureContext', { configurable: true, value: true });
Object.defineProperty(globalThis, 'navigator', {
  configurable: true,
  value: { clipboard: { async writeText(value) { copied.push(value); } } },
});
await import('../js/main.js');

function click(label) {
  const button = elements.keypad.children.find((item) => item.textContent === label);
  assert.ok(button, `Botão ${label} deve existir`);
  button.listeners.click();
}

test('ANS sem cálculo anterior informa indisponibilidade sem inserir zero', () => {
  click('ANS');
  assert.equal(elements['copy-status'].textContent, 'Nenhum resultado anterior para reutilizar.');
  click('2');
  click('=');
  assert.equal(elements.result.textContent, '2');
});

test('renderiza todos os botões e executa sequência por toque', () => {
  assert.equal(elements.keypad.children.length, 45);
  assert.equal(elements['history-panel'].hidden, true);
  assert.ok(elements.keypad.children.every((button) => button.tagName === 'BUTTON'));
  click('2');
  click('=');
  assert.equal(elements.result.textContent, '2');
  click('(');
  assert.equal(elements.result.textContent, '(');
  click('3');
  click('+');
  click('4');
  click(')');
  click('=');
  assert.equal(elements.result.textContent, '7');
});

test('funções, apagar, limpar e histórico funcionam pela interface', () => {
  click('sin');
  click('0');
  click(')');
  click('=');
  assert.equal(elements.result.textContent, '0');
  click('DEL');
  assert.equal(elements.result.textContent, '0');
  assert.ok(elements.history.textContent.includes('sin(0) = 0'));
  click('Clear Hist');
  assert.equal(elements.history.textContent, '');
  click('C');
  assert.equal(elements.result.textContent, '0');
  click('2');
  click('pi');
  click('=');
  assert.equal(elements.result.textContent, String(Number((2 * Math.PI).toPrecision(15))));
  click('C');
  click('.');
  click('5');
  click('+');
  click('0');
  click('.');
  click('5');
  click('=');
  assert.equal(elements.result.textContent, '1');
  click('C');
  click('2');
  click('(');
  click('3');
  click(')');
  click('=');
  assert.equal(elements.result.textContent, '6');
});

test('teclado físico calcula, apaga e ignora campos de texto', () => {
  let prevented = false;
  const send = (key, target = new FakeElement()) => {
    prevented = false;
    documentListeners.keydown({
      key,
      target,
      preventDefault() { prevented = true; },
    });
  };
  send('8');
  assert.equal(prevented, true);
  send('*');
  send('5');
  send('Enter');
  assert.equal(elements.result.textContent, '40');
  send('Backspace');
  assert.equal(elements.result.textContent, '4');
  const input = new FakeElement('INPUT');
  send('9', input);
  assert.equal(prevented, false);
  assert.equal(elements.result.textContent, '4');
});

test('não intercepta Enter quando o foco está em um botão acessível', () => {
  let prevented = false;
  const resultBefore = elements.result.textContent;
  const focusedButton = new FakeElement('BUTTON');
  documentListeners.keydown({
    key: 'Enter',
    target: focusedButton,
    preventDefault() { prevented = true; },
  });
  assert.equal(prevented, false);
  assert.equal(elements.result.textContent, resultBefore);
});

test('ignora separadores decimais duplicados no mesmo número', () => {
  click('C');
  click('1');
  click('.');
  click('2');
  click('.');
  click('3');
  click('=');
  assert.equal(elements.result.textContent, '1.23');

  click('C');
  click('2');
  click('^');
  click('1');
  click('.');
  click('2');
  click('.');
  click('5');
  click('=');
  assert.equal(elements.result.textContent, String(Number((2 ** 1.25).toPrecision(15))));
});

test('nomes acessíveis dos botões preservam o texto visível', () => {
  for (const button of elements.keypad.children) {
    assert.ok(button.attributes['aria-label'].includes(button.textContent),
      `O nome acessível deve incluir o texto visível: ${button.textContent}`);
  }
});

test('alterna graus e radianos com resultado trigonométrico correto', () => {
  click('C'); click('sin'); click('9'); click('0'); click(')'); click('=');
  assert.ok(Math.abs(Number(elements.result.textContent) - Math.sin(90)) < 1e-12);
  elements['angle-toggle'].listeners.click();
  assert.equal(elements['angle-toggle'].textContent, 'DEG');
  click('C'); click('sin'); click('9'); click('0'); click(')'); click('=');
  assert.ok(Math.abs(Number(elements.result.textContent) - 1) < 1e-12);
  assert.equal(elements['angle-toggle'].attributes['aria-pressed'], 'true');
  elements['angle-toggle'].listeners.click();
  assert.equal(elements['angle-toggle'].textContent, 'RAD');
});

test('ANS reutiliza o último resultado sem concatenar incorretamente', () => {
  click('C'); click('4'); click('+'); click('6'); click('=');
  click('C'); click('2'); click('+'); click('ANS'); click('=');
  assert.equal(elements.result.textContent, '12');
});

test('memória MC, MR, M+ e M- funciona sem alterar o histórico', () => {
  click('C'); click('8'); click('+'); click('2'); click('=');
  click('M+');
  assert.equal(elements['memory-status'].textContent, 'M');
  assert.equal(elements['memory-status'].attributes['aria-label'], 'Memória armazenada');

  click('C'); click('MR'); click('+'); click('5'); click('=');
  assert.equal(elements.result.textContent, '15');

  click('M-');
  click('C'); click('MR'); click('=');
  assert.equal(elements.result.textContent, '-5');

  click('MC');
  assert.equal(elements['memory-status'].textContent, '');
  assert.equal(elements['memory-status'].attributes['aria-label'], 'Memória vazia');
  click('MR');
  assert.equal(elements.result.textContent, 'Memória vazia');
});

test('avisa quando o navegador bloqueia a gravação do histórico sem perder o cálculo', () => {
  const originalSetItem = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = () => { throw new Error('quota exceeded'); };
  try {
    click('C'); click('6'); click('+'); click('7'); click('=');
    assert.equal(elements.result.textContent, '13');
    assert.match(elements['copy-status'].textContent, /não foi possível salvar no histórico/i);
  } finally {
    globalThis.localStorage.setItem = originalSetItem;
  }
});

test('avisa quando o navegador impede apagar o histórico', () => {
  const originalRemoveItem = globalThis.localStorage.removeItem;
  globalThis.localStorage.removeItem = () => { throw new Error('storage blocked'); };
  try {
    click('Clear Hist');
    assert.match(elements['copy-status'].textContent, /não foi possível apagar o histórico/i);
  } finally {
    globalThis.localStorage.removeItem = originalRemoveItem;
  }
});

test('overflow em M+ preserva o valor válido já armazenado', () => {
  click('MC');
  click('C'); click('fact'); click('1'); click('7'); click('0'); click(')'); click('=');
  const factorial170 = Number(elements.result.textContent);
  assert.ok(Number.isFinite(factorial170));
  click('M+');
  for (let i = 0; i < 23; i++) click('M+');
  click('M+');
  assert.equal(elements.result.textContent, 'Valor de memória fora dos limites');

  click('C'); click('MR'); click('=');
  const restoredMemory = Number(elements.result.textContent);
  assert.ok(Number.isFinite(restoredMemory));
  assert.ok(Math.abs(restoredMemory / (factorial170 * 24) - 1) < 1e-12);
});

test('histórico abre, recupera expressão e fecha após reutilização', () => {
  click('Clear Hist');
  click('C'); click('9'); click('*'); click('7'); click('=');
  assert.equal(elements['history-toggle'].textContent, 'Histórico (1)');
  elements['history-toggle'].listeners.click();
  assert.equal(elements['history-panel'].hidden, false);
  assert.equal(elements['history-toggle'].attributes['aria-expanded'], 'true');
  const row = elements['history-list'].children[0];
  assert.equal(row.children[0].textContent, '9*7 = 63');
  row.children[0].listeners.click();
  assert.equal(elements.result.textContent, '9*7');
  assert.equal(elements['history-panel'].hidden, true);
  assert.equal(elements['history-toggle'].attributes['aria-expanded'], 'false');
});

test('histórico permite excluir um item sem apagar os demais', () => {
  click('Clear Hist');
  click('C'); click('2'); click('+'); click('3'); click('=');
  click('C'); click('4'); click('+'); click('5'); click('=');
  assert.equal(elements['history-toggle'].textContent, 'Histórico (2)');
  elements['history-toggle'].listeners.click();
  const newestRow = elements['history-list'].children[0];
  assert.equal(newestRow.children[0].textContent, '4+5 = 9');
  newestRow.children[1].listeners.click();
  assert.equal(elements['history-toggle'].textContent, 'Histórico (1)');
  assert.equal(elements['history-list'].children[0].children[0].textContent, '2+3 = 5');
});


test('copia expressão e resultado com confirmação acessível', async () => {
  click('C'); click('1'); click('+'); click('2'); click('=');
  await elements['copy-expression'].listeners.click();
  await elements['copy-result'].listeners.click();
  assert.deepEqual(copied.slice(-2), ['1+2', '3']);
  assert.equal(elements['copy-status'].textContent, 'Resultado copiado.');
});


test('exibe resultados decimais sem resíduos binários e mantém cálculo encadeado', () => {
  click('C'); click('0'); click('.'); click('1'); click('+'); click('0'); click('.'); click('2'); click('=');
  assert.equal(elements.result.textContent, '0.3');
  click('+'); click('0'); click('.'); click('1'); click('=');
  assert.equal(elements.result.textContent, '0.4');
});


test('porcentagem funciona pela interface e pelo teclado físico', () => {
  click('C'); click('2'); click('0'); click('0'); click('*'); click('1'); click('0'); click('%'); click('=');
  assert.equal(elements.result.textContent, '20');
  click('C'); click('2'); click('0'); click('0'); click('+'); click('1'); click('0'); click('%'); click('=');
  assert.equal(elements.result.textContent, '220');
  click('C'); click('1'); click('0'); click('%'); click('=');
  assert.equal(elements.result.textContent, '0.1');
  let prevented = false;
  const send = (key) => documentListeners.keydown({ key, target: new FakeElement(), preventDefault() { prevented = true; } });
  click('C'); send('2'); send('0'); send('0'); send('+'); send('1'); send('0'); send('%'); send('Enter');
  assert.equal(prevented, true);
  assert.equal(elements.result.textContent, '220');
});

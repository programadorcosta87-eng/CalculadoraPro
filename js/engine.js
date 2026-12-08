/**
 * Engine Hardened para CALCULADORA PRO.
 */
import { tokenize, TokenType } from './tokenizer.js';
import { parse } from './parser.js';

const MATH_FUNCTIONS = {
  sqrt: (v) => { if (v < 0) throw new Error('Domínio Inválido: Raiz negativa'); return Math.sqrt(v); },
  cbrt: Math.cbrt,
  fact: (n) => {
    if (n < 0 || !Number.isInteger(n)) throw new Error('Fatorial inválido');
    if (n > 170) return Infinity;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  },
  log: (v) => { if (v <= 0) throw new Error('Domínio Inválido: Log'); return Math.log10(v); },
  ln: (v) => { if (v <= 0) throw new Error('Domínio Inválido: Ln'); return Math.log(v); },
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  abs: Math.abs, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
};

const CONSTANTS = { pi: Math.PI, e: Math.E };

export function calculate(expression) {
  const tokens = tokenize(expression);
  const rpn = parse(tokens);
  const stack = [];

  for (const token of rpn) {
    if (token.type === TokenType.NUMBER) {
      stack.push(parseFloat(token.value));
    } else if (token.type === TokenType.CONSTANT) {
      stack.push(CONSTANTS[token.value]);
    } else if (token.type === TokenType.OPERATOR) {
      if (stack.length < 2) throw new Error('Operação incompleta');
      const b = stack.pop();
      const a = stack.pop();
      let res;
      switch (token.value) {
        case '+': res = a + b; break;
        case '-': res = a - b; break;
        case '*': res = a * b; break;
        case '/':
          if (b === 0) throw new Error('Divisão por zero');
          res = a / b;
          break;
        case '%': res = a % b; break;
        case '^': res = Math.pow(a, b); break;
      }
      if (!Number.isFinite(res)) throw new Error('Resultado fora dos limites');
      stack.push(res);
    } else if (token.type === TokenType.FUNCTION) {
      if (stack.length < 1) throw new Error('Função sem argumento');
      const arg = stack.pop();
      const res = MATH_FUNCTIONS[token.value](arg);
      if (isNaN(res)) throw new Error('Resultado inválido (NaN)');
      stack.push(res);
    }
  }

  if (stack.length !== 1) throw new Error('Expressão malformada');
  return stack[0];
}

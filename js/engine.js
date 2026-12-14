/**
 * Engine Hardened para CALCULADORA PRO.
 * Avaliação segura em RPN — sem eval/Function.
 */
import { tokenize, TokenType } from './tokenizer.js';
import { parse } from './parser.js';

const MATH_FUNCTIONS = {
  sqrt: (v) => {
    if (v < 0) throw new Error('Domínio inválido: raiz de número negativo');
    return Math.sqrt(v);
  },
  cbrt: Math.cbrt,
  fact: (n) => {
    if (n < 0 || !Number.isInteger(n)) throw new Error('Fatorial inválido (use inteiro ≥ 0)');
    if (n > 170) throw new Error('Fatorial fora dos limites (máx. 170)');
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  },
  log: (v) => {
    if (v <= 0) throw new Error('Domínio inválido: log requer argumento > 0');
    return Math.log10(v);
  },
  ln: (v) => {
    if (v <= 0) throw new Error('Domínio inválido: ln requer argumento > 0');
    return Math.log(v);
  },
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: (v) => {
    if (v < -1 || v > 1) throw new Error('Domínio inválido: asin');
    return Math.asin(v);
  },
  acos: (v) => {
    if (v < -1 || v > 1) throw new Error('Domínio inválido: acos');
    return Math.acos(v);
  },
  atan: Math.atan,
  abs: Math.abs,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
};

const CONSTANTS = { pi: Math.PI, e: Math.E };

/**
 * Avalia uma expressão matemática de forma segura.
 * @param {string} expression
 * @returns {number}
 */
export function calculate(expression) {
  const trimmed = String(expression).trim();
  if (!trimmed) throw new Error('Expressão vazia');

  const tokens = tokenize(trimmed);
  const rpn = parse(tokens);
  const stack = [];

  for (const token of rpn) {
    if (token.type === TokenType.NUMBER) {
      const n = parseFloat(token.value);
      if (!Number.isFinite(n)) throw new Error('Número inválido');
      stack.push(n);
    } else if (token.type === TokenType.CONSTANT) {
      stack.push(CONSTANTS[token.value]);
    } else if (token.type === TokenType.UNARY_MINUS) {
      if (stack.length < 1) throw new Error('Operação incompleta');
      stack.push(-stack.pop());
    } else if (token.type === TokenType.OPERATOR) {
      if (stack.length < 2) throw new Error('Operação incompleta');
      const b = stack.pop();
      const a = stack.pop();
      let res;
      switch (token.value) {
        case '+':
          res = a + b;
          break;
        case '-':
          res = a - b;
          break;
        case '*':
          res = a * b;
          break;
        case '/':
          if (b === 0) throw new Error('Divisão por zero');
          res = a / b;
          break;
        case '%':
          // Porcentagem: a%b = (a/100)*b  →  10%1000 = 100
          res = (a / 100) * b;
          break;
        case '^':
          res = Math.pow(a, b);
          break;
        default:
          throw new Error(`Operador desconhecido: ${token.value}`);
      }
      if (!Number.isFinite(res)) throw new Error('Resultado fora dos limites');
      stack.push(res);
    } else if (token.type === TokenType.FUNCTION) {
      if (stack.length < 1) throw new Error('Função sem argumento');
      const arg = stack.pop();
      const fn = MATH_FUNCTIONS[token.value];
      if (!fn) throw new Error(`Função desconhecida: ${token.value}`);
      const res = fn(arg);
      if (!Number.isFinite(res)) throw new Error('Resultado inválido');
      stack.push(res);
    }
  }

  if (stack.length !== 1) throw new Error('Expressão malformada');
  return stack[0];
}

/**
 * Formata o resultado em padrão brasileiro:
 * milhar com ponto, decimal com vírgula (ex.: 1056.5 → 1.056,5).
 * @param {number} value
 * @returns {string}
 */
export function formatResult(value) {
  if (!Number.isFinite(value)) return String(value);

  const rounded = Math.round(value * 1e12) / 1e12;

  let fractionDigits = 0;
  if (!Number.isInteger(rounded)) {
    const s = rounded.toFixed(10).replace(/\.?0+$/, '');
    const dot = s.indexOf('.');
    fractionDigits = dot >= 0 ? s.length - dot - 1 : 0;
  }

  return rounded.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: Math.min(10, Math.max(fractionDigits, 0)),
    useGrouping: true,
  });
}

/** Motor matemático sem eval/Function e com validação de domínio. */
import { tokenize, TokenType } from './tokenizer.js';
import { parse } from './parser.js';

const MATH_FUNCTIONS = {
  sqrt: (v) => { if (v < 0) throw new Error('Domínio inválido: raiz negativa'); return Math.sqrt(v); },
  cbrt: Math.cbrt,
  fact: (n) => {
    if (n < 0 || !Number.isInteger(n)) throw new Error('Fatorial exige inteiro não negativo');
    if (n > 170) throw new Error('Fatorial excede o limite numérico');
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
  },
  log: (v) => { if (v <= 0) throw new Error('Domínio inválido: logaritmo'); return Math.log10(v); },
  ln: (v) => { if (v <= 0) throw new Error('Domínio inválido: logaritmo natural'); return Math.log(v); },
  sin: Math.sin, cos: Math.cos,
  tan: (v) => {
    if (Math.abs(Math.cos(v)) < 1e-15) throw new Error('Tangente indefinida neste ângulo');
    return Math.tan(v);
  },
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  abs: Math.abs, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
};
const CONSTANTS = { pi: Math.PI, e: Math.E };

export function calculate(expression, { angleMode = 'RAD' } = {}) {
  if (angleMode !== 'RAD' && angleMode !== 'DEG') throw new Error('Modo angular inválido');
  const toRadians = (value) => angleMode === 'DEG' ? value * Math.PI / 180 : value;
  const fromRadians = (value) => angleMode === 'DEG' ? value * 180 / Math.PI : value;
  const functions = {
    ...MATH_FUNCTIONS,
    sin: (value) => Math.sin(toRadians(value)),
    cos: (value) => Math.cos(toRadians(value)),
    tan: (value) => {
      const radians = toRadians(value);
      if (Math.abs(Math.cos(radians)) < 1e-15) throw new Error('Tangente indefinida neste ângulo');
      return Math.tan(radians);
    },
    asin: (value) => fromRadians(Math.asin(value)),
    acos: (value) => fromRadians(Math.acos(value)),
    atan: (value) => fromRadians(Math.atan(value)),
  };
  const rpn = parse(tokenize(expression));
  const stack = [];

  for (const token of rpn) {
    if (token.type === TokenType.NUMBER) {
      const value = Number(token.value);
      if (!Number.isFinite(value)) throw new Error('Número fora dos limites');
      stack.push(value);
    } else if (token.type === TokenType.CONSTANT) {
      stack.push(CONSTANTS[token.value]);
    } else if (token.type === TokenType.OPERATOR) {
      if (token.value === 'percent') {
        if (stack.length < 1) throw new Error('Porcentagem sem valor');
        const previous = stack.pop();
        const numeric = previous && typeof previous === 'object' && previous.kind === 'percent' ? previous.value : previous;
        stack.push({ kind: 'percent', value: numeric / 100 });
        continue;
      }
      if (token.value === 'u+' || token.value === 'u-') {
        if (stack.length < 1) throw new Error('Operação unária incompleta');
        const value = stack.pop();
        if (value && typeof value === 'object' && value.kind === 'percent') {
          stack.push({ kind: 'percent', value: token.value === 'u-' ? -value.value : value.value });
        } else {
          stack.push(token.value === 'u-' ? -value : value);
        }
        continue;
      }
      if (stack.length < 2) throw new Error('Operação incompleta');
      const rawB = stack.pop();
      const rawA = stack.pop();
      const a = rawA && typeof rawA === 'object' && rawA.kind === 'percent' ? rawA.value : rawA;
      const b = rawB && typeof rawB === 'object' && rawB.kind === 'percent' ? rawB.value : rawB;
      let result;
      switch (token.value) {
        case '+': result = a + (rawB?.kind === 'percent' ? a * b : b); break;
        case '-': result = a - (rawB?.kind === 'percent' ? a * b : b); break;
        case '*': result = a * b; break;
        case '/':
          if (b === 0) throw new Error('Divisão por zero');
          result = a / b;
          break;
        case '^': result = Math.pow(a, b); break;
        default: throw new Error('Operador desconhecido');
      }
      if (!Number.isFinite(result)) throw new Error('Resultado fora dos limites');
      stack.push(result);
    } else if (token.type === TokenType.FUNCTION) {
      if (stack.length < 1) throw new Error('Função sem argumento');
      const fn = functions[token.value];
      if (!fn) throw new Error('Função desconhecida');
      const argument = stack.pop();
      const result = fn(argument && typeof argument === 'object' && argument.kind === 'percent' ? argument.value : argument);
      if (!Number.isFinite(result)) throw new Error('Resultado inválido ou fora dos limites');
      stack.push(result);
    }
  }

  if (stack.length !== 1) throw new Error('Expressão malformada');
  const finalValue = stack[0] && typeof stack[0] === 'object' && stack[0].kind === 'percent' ? stack[0].value : stack[0];
  if (!Number.isFinite(finalValue)) throw new Error('Expressão malformada');
  return finalValue;
}

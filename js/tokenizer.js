/** Tokenizer com lista permitida de funções, constantes e operadores. */
export const TokenType = {
  NUMBER: 'NUMBER',
  OPERATOR: 'OPERATOR',
  FUNCTION: 'FUNCTION',
  PAREN_OPEN: 'PAREN_OPEN',
  PAREN_CLOSE: 'PAREN_CLOSE',
  CONSTANT: 'CONSTANT',
};

const OPERATORS = new Set(['+', '-', '*', '/', '%', '^']);
const FUNCTIONS = new Set(['sqrt', 'cbrt', 'fact', 'log', 'ln', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'abs', 'sinh', 'cosh', 'tanh']);
const CONSTANTS = new Set(['pi', 'e']);

export function tokenize(expression) {
  if (typeof expression !== 'string' || expression.length > 1000) {
    throw new Error('Entrada inválida: limite de caracteres excedido.');
  }

  const tokens = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];
    if (/\\s/.test(char)) { i++; continue; }

    if (/\\d/.test(char) || char === '.') {
      const start = i;
      let dots = 0;
      while (i < expression.length && /[\\d.]/.test(expression[i])) {
        if (expression[i] === '.') dots++;
        i++;
      }

      // Notação científica permite continuar operações após resultados como 1e-7.
      if (expression[i] === 'e' || expression[i] === 'E') {
        i++;
        if (expression[i] === '+' || expression[i] === '-') i++;
        const exponentStart = i;
        while (i < expression.length && /\\d/.test(expression[i])) i++;
        if (i === exponentStart) throw new Error('Expoente numérico inválido');
      }

      const value = expression.slice(start, i);
      if (
        dots > 1 ||
        value.length > 24 ||
        !/^\\d*\\.?\\d+(?:[eE][+-]?\\d+)?$/.test(value) ||
        !Number.isFinite(Number(value))
      ) {
        throw new Error('Número inválido ou fora dos limites');
      }
      tokens.push({ type: TokenType.NUMBER, value });
      continue;
    }

    if (char === '(') { tokens.push({ type: TokenType.PAREN_OPEN, value: char }); i++; continue; }
    if (char === ')') { tokens.push({ type: TokenType.PAREN_CLOSE, value: char }); i++; continue; }

    if (OPERATORS.has(char)) {
      tokens.push({ type: TokenType.OPERATOR, value: char });
      i++;
      continue;
    }

    if (/[a-zA-Z]/.test(char)) {
      const start = i;
      while (i < expression.length && /[a-zA-Z]/.test(expression[i])) i++;
      const word = expression.slice(start, i).toLowerCase();
      if (FUNCTIONS.has(word)) tokens.push({ type: TokenType.FUNCTION, value: word });
      else if (CONSTANTS.has(word)) tokens.push({ type: TokenType.CONSTANT, value: word });
      else throw new Error(`Token desconhecido: ${word}`);
      continue;
    }

    throw new Error(`Caractere inválido: ${char}`);
  }
  return tokens;
}

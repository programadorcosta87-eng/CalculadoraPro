/**
 * Tokenizer Seguro para CALCULADORA PRO.
 */
export const TokenType = {
  NUMBER: 'NUMBER',
  OPERATOR: 'OPERATOR',
  FUNCTION: 'FUNCTION',
  PAREN_OPEN: 'PAREN_OPEN',
  PAREN_CLOSE: 'PAREN_CLOSE',
  CONSTANT: 'CONSTANT',
};

// Whitelist rigorosa
const OPERATORS = ['+', '-', '*', '/', '%', '^'];
const FUNCTIONS = new Set(['sqrt', 'cbrt', 'fact', 'log', 'ln', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'abs', 'sinh', 'cosh', 'tanh']);
const CONSTANTS = new Set(['pi', 'e']);

export function tokenize(expression) {
  if (typeof expression !== 'string' || expression.length > 1000) {
    throw new Error('Entrada inválida: limite de caracteres excedido.');
  }

  const tokens = [];
  let i = 0;

  while (i < expression.length) {
    let char = expression[i];

    if (/\s/.test(char)) { i++; continue; }

    // Números com limite de precisão
    if (/\d/.test(char) || char === '.') {
      let num = '';
      while (i < expression.length && (/\d/.test(expression[i]) || expression[i] === '.')) {
        num += expression[i];
        i++;
      }
      if (num.length > 20) throw new Error('Número excessivamente longo');
      tokens.push({ type: TokenType.NUMBER, value: num });
      continue;
    }

    if (char === '(') { tokens.push({ type: TokenType.PAREN_OPEN, value: '(' }); i++; continue; }
    if (char === ')') { tokens.push({ type: TokenType.PAREN_CLOSE, value: ')' }); i++; continue; }

    if (OPERATORS.includes(char)) {
      tokens.push({ type: TokenType.OPERATOR, value: char });
      i++;
      continue;
    }

    if (/[a-zA-Z]/.test(char)) {
      let word = '';
      while (i < expression.length && /[a-zA-Z]/.test(expression[i])) {
        word += expression[i].toLowerCase();
        i++;
      }
      if (FUNCTIONS.has(word)) tokens.push({ type: TokenType.FUNCTION, value: word });
      else if (CONSTANTS.has(word)) tokens.push({ type: TokenType.CONSTANT, value: word });
      else throw new Error(`Token desconhecido: ${word}`);
      continue;
    }
    throw new Error(`Caractere inválido: ${char}`);
  }
  return tokens;
}

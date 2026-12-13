/**
 * Tokenizer Seguro para CALCULADORA PRO.
 * Whitelist rigorosa + suporte a unary minus e validação de números.
 */
export const TokenType = {
  NUMBER: 'NUMBER',
  OPERATOR: 'OPERATOR',
  UNARY_MINUS: 'UNARY_MINUS',
  FUNCTION: 'FUNCTION',
  PAREN_OPEN: 'PAREN_OPEN',
  PAREN_CLOSE: 'PAREN_CLOSE',
  CONSTANT: 'CONSTANT',
};

const OPERATORS = new Set(['+', '-', '*', '/', '%', '^']);
const FUNCTIONS = new Set([
  'sqrt', 'cbrt', 'fact', 'log', 'ln',
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'abs', 'sinh', 'cosh', 'tanh'
]);
const CONSTANTS = new Set(['pi', 'e']);

/**
 * @param {string} expression
 * @returns {Array<{type: string, value: string}>}
 */
export function tokenize(expression) {
  if (typeof expression !== 'string') {
    throw new Error('Entrada inválida');
  }
  if (expression.length === 0) {
    throw new Error('Expressão vazia');
  }
  if (expression.length > 1000) {
    throw new Error('Limite de caracteres excedido (máx. 1000)');
  }

  const tokens = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];

    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // Números (com no máximo um ponto decimal)
    if (/\d/.test(char) || (char === '.' && i + 1 < expression.length && /\d/.test(expression[i + 1]))) {
      let num = '';
      let hasDot = false;
      while (i < expression.length && (/\d/.test(expression[i]) || expression[i] === '.')) {
        if (expression[i] === '.') {
          if (hasDot) throw new Error('Número inválido: múltiplos pontos decimais');
          hasDot = true;
        }
        num += expression[i];
        i++;
      }
      if (num === '.' || num.length > 20) {
        throw new Error(num === '.' ? 'Número inválido' : 'Número excessivamente longo');
      }
      tokens.push({ type: TokenType.NUMBER, value: num });
      continue;
    }

    if (char === '(') {
      tokens.push({ type: TokenType.PAREN_OPEN, value: '(' });
      i++;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: TokenType.PAREN_CLOSE, value: ')' });
      i++;
      continue;
    }

    if (OPERATORS.has(char)) {
      if (char === '-') {
        const prev = tokens[tokens.length - 1];
        const isUnary =
          tokens.length === 0 ||
          (prev &&
            (prev.type === TokenType.OPERATOR ||
              prev.type === TokenType.UNARY_MINUS ||
              prev.type === TokenType.PAREN_OPEN ||
              prev.type === TokenType.FUNCTION));
        if (isUnary) {
          tokens.push({ type: TokenType.UNARY_MINUS, value: 'u-' });
          i++;
          continue;
        }
      }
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
      if (FUNCTIONS.has(word)) {
        tokens.push({ type: TokenType.FUNCTION, value: word });
      } else if (CONSTANTS.has(word)) {
        tokens.push({ type: TokenType.CONSTANT, value: word });
      } else {
        throw new Error(`Token desconhecido: ${word}`);
      }
      continue;
    }

    throw new Error(`Caractere inválido: ${char}`);
  }

  return tokens;
}

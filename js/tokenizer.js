/**
 * Tokenizer Seguro para CALCULADORA PRO.
 * Suporta notação brasileira: . = milhar, , = decimal (ex.: 1.234,56).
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
  'abs', 'sinh', 'cosh', 'tanh',
]);
const CONSTANTS = new Set(['pi', 'e']);

/**
 * Normaliza literal numérico (pt-BR ou en) para string parseável por parseFloat.
 * - 1.234,56 → 1234.56
 * - 62.493   → 62493   (milhar)
 * - 5,5      → 5.5
 * - 3.14     → 3.14    (decimal com ponto)
 * @param {string} raw
 * @returns {string}
 */
export function normalizeNumberLiteral(raw) {
  if (!raw || raw === ',' || raw === '.') {
    throw new Error('Número inválido');
  }

  const commaCount = (raw.match(/,/g) || []).length;
  const dotCount = (raw.match(/\./g) || []).length;

  if (commaCount > 1) {
    throw new Error('Número inválido: múltiplas vírgulas');
  }

  // Tem vírgula → notação brasileira (ponto = milhar, vírgula = decimal)
  if (commaCount === 1) {
    const normalized = raw.replace(/\./g, '').replace(',', '.');
    if (!/^\d+(\.\d+)?$/.test(normalized)) {
      throw new Error('Número inválido');
    }
    return normalized;
  }

  // Só pontos
  if (dotCount >= 1) {
    // Padrão de milhar: 1.000 ou 62.493 ou 1.000.000
    if (/^\d{1,3}(\.\d{3})+$/.test(raw)) {
      return raw.replace(/\./g, '');
    }
    // Um único ponto → decimal estilo 3.14
    if (dotCount === 1) {
      return raw;
    }
    throw new Error('Número inválido: pontos decimais/milhar ambíguos');
  }

  return raw;
}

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
  if (expression.length > 2000) {
    throw new Error('Limite de caracteres excedido');
  }

  const tokens = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];

    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // Números: dígitos, pontos de milhar e vírgula decimal
    if (
      /\d/.test(char) ||
      (char === ',' && i + 1 < expression.length && /\d/.test(expression[i + 1])) ||
      (char === '.' && i + 1 < expression.length && /\d/.test(expression[i + 1]))
    ) {
      let raw = '';
      while (
        i < expression.length &&
        (/\d/.test(expression[i]) || expression[i] === '.' || expression[i] === ',')
      ) {
        raw += expression[i];
        i++;
      }
      if (raw.length > 40) {
        throw new Error('Número excessivamente longo');
      }
      const normalized = normalizeNumberLiteral(raw);
      tokens.push({ type: TokenType.NUMBER, value: normalized });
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

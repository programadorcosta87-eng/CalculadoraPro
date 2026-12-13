/**
 * Parser (Shunting-yard) Seguro para CALCULADORA PRO.
 * Converte tokens infix para RPN (Reverse Polish Notation).
 */
import { TokenType } from './tokenizer.js';

// Precedência: ^ é associativo à direita; unary minus tem alta precedência
const PRECEDENCE = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3, 'u-': 4 };
const RIGHT_ASSOC = new Set(['^', 'u-']);

/**
 * @param {Array<{type: string, value: string}>} tokens
 * @returns {Array<{type: string, value: string}>}
 */
export function parse(tokens) {
  if (!Array.isArray(tokens) || tokens.length === 0) {
    throw new Error('Expressão vazia');
  }

  const outputQueue = [];
  const operatorStack = [];
  let parenDepth = 0;

  for (const token of tokens) {
    switch (token.type) {
      case TokenType.NUMBER:
      case TokenType.CONSTANT:
        outputQueue.push(token);
        break;

      case TokenType.FUNCTION:
        operatorStack.push(token);
        break;

      case TokenType.UNARY_MINUS:
        operatorStack.push(token);
        break;

      case TokenType.PAREN_OPEN:
        parenDepth++;
        if (parenDepth > 20) throw new Error('Aninhamento de parênteses muito profundo');
        operatorStack.push(token);
        break;

      case TokenType.PAREN_CLOSE:
        parenDepth--;
        if (parenDepth < 0) throw new Error('Parênteses desbalanceados');
        while (
          operatorStack.length > 0 &&
          operatorStack[operatorStack.length - 1].type !== TokenType.PAREN_OPEN
        ) {
          outputQueue.push(operatorStack.pop());
        }
        if (operatorStack.length === 0) {
          throw new Error('Parênteses desbalanceados');
        }
        operatorStack.pop(); // Remove '('
        if (
          operatorStack.length > 0 &&
          operatorStack[operatorStack.length - 1].type === TokenType.FUNCTION
        ) {
          outputQueue.push(operatorStack.pop());
        }
        break;

      case TokenType.OPERATOR: {
        while (operatorStack.length > 0) {
          const top = operatorStack[operatorStack.length - 1];
          if (top.type !== TokenType.OPERATOR && top.type !== TokenType.UNARY_MINUS) break;

          const topPrec = PRECEDENCE[top.value];
          const currPrec = PRECEDENCE[token.value];
          const shouldPop = RIGHT_ASSOC.has(token.value)
            ? topPrec > currPrec
            : topPrec >= currPrec;

          if (!shouldPop) break;
          outputQueue.push(operatorStack.pop());
        }
        operatorStack.push(token);
        break;
      }

      default:
        throw new Error(`Token inesperado: ${token.type}`);
    }
  }

  if (parenDepth !== 0) throw new Error('Parênteses não fechados');

  while (operatorStack.length > 0) {
    const op = operatorStack.pop();
    if (op.type === TokenType.PAREN_OPEN || op.type === TokenType.PAREN_CLOSE) {
      throw new Error('Erro sintático nos parênteses');
    }
    outputQueue.push(op);
  }

  return outputQueue;
}

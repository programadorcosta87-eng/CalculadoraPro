/**
 * Parser Seguro para CALCULADORA PRO.
 */
import { TokenType } from './tokenizer.js';

const PRECEDENCE = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3 };

export function parse(tokens) {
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

      case TokenType.PAREN_OPEN:
        parenDepth++;
        if (parenDepth > 20) throw new Error('Aninhamento de parênteses muito profundo');
        operatorStack.push(token);
        break;

      case TokenType.PAREN_CLOSE:
        parenDepth--;
        if (parenDepth < 0) throw new Error('Parênteses desbalanceados');
        while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1].type !== TokenType.PAREN_OPEN) {
          outputQueue.push(operatorStack.pop());
        }
        operatorStack.pop(); // Remove '('
        if (operatorStack.length > 0 && operatorStack[operatorStack.length - 1].type === TokenType.FUNCTION) {
          outputQueue.push(operatorStack.pop());
        }
        break;

      case TokenType.OPERATOR:
        while (
          operatorStack.length > 0 &&
          operatorStack[operatorStack.length - 1].type === TokenType.OPERATOR &&
          PRECEDENCE[operatorStack[operatorStack.length - 1].value] >= PRECEDENCE[token.value]
        ) {
          outputQueue.push(operatorStack.pop());
        }
        operatorStack.push(token);
        break;
    }
  }

  if (parenDepth !== 0) throw new Error('Parênteses não fechados');

  while (operatorStack.length > 0) {
    const op = operatorStack.pop();
    if (op.type === TokenType.PAREN_OPEN) throw new Error('Erro sintático nos parênteses');
    outputQueue.push(op);
  }

  return outputQueue;
}

/**
 * Parser seguro: converte tokens para notação pós-fixada (RPN).
 * Suporta operadores unários e potência associativa à direita.
 */
import { TokenType } from './tokenizer.js';

const PRECEDENCE = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, 'u+': 3, 'u-': 3, '^': 4 };
const RIGHT_ASSOCIATIVE = new Set(['^', 'u+', 'u-']);

export function parse(tokens) {
  if (!Array.isArray(tokens) || tokens.length === 0) throw new Error('Digite uma expressão');

  const outputQueue = [];
  const operatorStack = [];
  let parenDepth = 0;
  let expectingOperand = true;
  let pendingFunctionParenthesis = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (pendingFunctionParenthesis && token.type !== TokenType.PAREN_OPEN) {
      throw new Error('A função precisa abrir seus próprios parênteses');
    }

    switch (token.type) {
      case TokenType.NUMBER:
      case TokenType.CONSTANT:
        if (!expectingOperand) throw new Error('Operadores ausentes entre valores');
        outputQueue.push(token);
        expectingOperand = false;
        break;

      case TokenType.FUNCTION:
        if (!expectingOperand || !tokens[i + 1] || tokens[i + 1].type !== TokenType.PAREN_OPEN) {
          throw new Error('A função precisa de parênteses');
        }
        operatorStack.push(token);
        pendingFunctionParenthesis = true;
        break;

      case TokenType.PAREN_OPEN:
        if (!expectingOperand) throw new Error('Operador ausente antes dos parênteses');
        pendingFunctionParenthesis = false;
        parenDepth++;
        if (parenDepth > 20) throw new Error('Aninhamento de parênteses muito profundo');
        operatorStack.push(token);
        expectingOperand = true;
        break;

      case TokenType.PAREN_CLOSE: {
        if (expectingOperand) throw new Error('Expressão incompleta antes de fechar parênteses');
        parenDepth--;
        if (parenDepth < 0) throw new Error('Parênteses desbalanceados');
        while (operatorStack.length && operatorStack[operatorStack.length - 1].type !== TokenType.PAREN_OPEN) {
          outputQueue.push(operatorStack.pop());
        }
        if (!operatorStack.length) throw new Error('Parênteses desbalanceados');
        operatorStack.pop();
        if (operatorStack.length && operatorStack[operatorStack.length - 1].type === TokenType.FUNCTION) {
          outputQueue.push(operatorStack.pop());
        }
        expectingOperand = false;
        break;
      }

      case TokenType.OPERATOR: {
        if (token.value === '%' && !expectingOperand) {
          outputQueue.push({ ...token, value: 'percent' });
          break;
        }
        let value = token.value;
        if (expectingOperand) {
          if (value !== '+' && value !== '-') throw new Error('Operador sem valor anterior');
          value = value === '+' ? 'u+' : 'u-';
        }

        const current = { ...token, value };
        if (!value.startsWith('u')) {
          while (operatorStack.length) {
            const top = operatorStack[operatorStack.length - 1];
            if (top.type !== TokenType.OPERATOR) break;
            const higher = PRECEDENCE[top.value] > PRECEDENCE[value];
            const equalLeft = PRECEDENCE[top.value] === PRECEDENCE[value] && !RIGHT_ASSOCIATIVE.has(value);
            if (!higher && !equalLeft) break;
            outputQueue.push(operatorStack.pop());
          }
        }
        operatorStack.push(current);
        expectingOperand = true;
        break;
      }

      default:
        throw new Error('Token inválido');
    }
  }

  if (pendingFunctionParenthesis) throw new Error('A função precisa de parênteses');
  if (parenDepth !== 0) throw new Error('Parênteses não fechados');
  if (expectingOperand) throw new Error('Expressão incompleta');

  while (operatorStack.length) {
    const op = operatorStack.pop();
    if (op.type === TokenType.PAREN_OPEN || op.type === TokenType.PAREN_CLOSE) {
      throw new Error('Erro sintático nos parênteses');
    }
    outputQueue.push(op);
  }

  return outputQueue;
}

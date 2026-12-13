# Relatório de Auditoria — Calculadora Pro

## A. Problemas encontrados (versão anterior)

1. **CSS quebrado**: classes `.keyboard` / `.expression` não batiam com o HTML (`.keypad` / `.history`) — grid de botões não aplicava.
2. **Unary minus ausente**: expressões como `-5` ou `2*-3` falhavam.
3. **Números inválidos**: múltiplos pontos (`1.2.3`) eram aceitos pelo tokenizer.
4. **Expressão vazia**: pressionar `=` com campo vazio gerava erro genérico.
5. **Associatividade de `^`**: tratada como left-associative (incorreto para potência).
6. **Formatação**: resultados com ruído de ponto flutuante (`0.1+0.2`).
7. **UX após `=`**: não diferenciava continuação com operador vs. nova expressão.
8. **Sem botão Backspace** na interface.
9. **Labels pouco amigáveis** (`sqrt`, `pi` em vez de √, π).
10. **README desatualizado** (referia pasta `src/` inexistente).

## B. Correções realizadas

- CSS alinhado às classes reais + redesign premium (dark, gradientes, estados hover/focus).
- Tokenizer com unary minus, validação de um único ponto decimal e limite de tamanho.
- Parser com associatividade à direita para `^`.
- Engine com mensagens de domínio claras e `formatResult()` anti-ruído.
- Main: fluxo pós-cálculo, Backspace, labels visuais, ARIA, teclado físico completo.
- Histórico com chave versionada e validação de schema.
- Documentação (README, AUDIT) atualizada.

## C. Testes manuais sugeridos

| Expressão        | Esperado                          |
|------------------|-----------------------------------|
| `2+2`            | `4`                               |
| `0.1+0.2`        | `0.3`                             |
| `-5+3`           | `-2`                              |
| `2*-3`           | `-6`                              |
| `2^3^2`          | `512` (right-assoc)               |
| `sqrt(16)`       | `4`                               |
| `sin(pi/2)`      | `1`                               |
| `1/0`            | Erro: Divisão por zero            |
| `sqrt(-1)`       | Erro: Domínio inválido            |
| `log(0)`         | Erro: Domínio inválido            |
| `fact(5)`        | `120`                             |
| `1.2.3`          | Erro: múltiplos pontos            |

## D. Segurança

- Sem `eval` / `new Function`.
- Whitelist de tokens.
- Limites: 1000 chars, 20 dígitos/número, 20 níveis de parênteses, fatorial ≤ 170.
- CSP restritiva em `vercel.json`.
- Histórico validado antes de restaurar do `localStorage`.

## E. Produção

- Arquivos estáticos; deploy em qualquer host estático.
- Headers de segurança configurados para Vercel.

## F. Pendências opcionais (futuro)

- Modo graus/radianos (toggle).
- Painel expandido de histórico clicável.
- Temas claro/escuro.
- Testes automatizados (Vitest/Jest) no CI.

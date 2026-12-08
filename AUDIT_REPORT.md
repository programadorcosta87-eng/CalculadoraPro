# Relatório de Auditoria — Calculadora Pro

## Escopo revisado
Interface HTML/CSS/JavaScript, parser, tokenizer, motor matemático, histórico local, cabeçalhos HTTP e fluxo automatizado de testes.

## Correções aplicadas nesta branch
- Parser RPN com sinais unários, precedência e potência associativa à direita.
- Lista permitida de tokens, funções e constantes; validação de entrada, limites e sintaxe, incluindo notação científica.
- Motor sem `eval`/`Function`, com validação de divisão/módulo por zero, domínios e resultados finitos.
- Histórico local com validação e tratamento de indisponibilidade do armazenamento.
- Interface responsiva, teclado físico, funções científicas, acessibilidade básica e visor que não injeta estilos inline (compatível com CSP).
- Cabeçalhos de segurança mantidos em `vercel.json`.
- Testes automatizados com Node.js e GitHub Actions.

## Testes automatizados
- `npm test` executado com Node.js 20.
- GitHub Actions, execução push **#25**, commit `a15e1e473a78f1d01d0d92d3844ec94eca1f3789`: **sucesso** em todos os passos, incluindo `Run calculator tests`.
- Cobertura: operações, sinais, precedência, funções científicas, notação científica, entradas malformadas, limites e overflow.

## Limitações conhecidas
- A aritmética usa ponto flutuante IEEE 754; não é um sistema de precisão decimal financeira.
- Trigonometria opera em radianos.
- `%` representa resto da divisão, não cálculo percentual.
- O histórico é armazenado apenas no navegador atual.
- O preview da Vercel foi gerado com estado READY, mas a proteção SSO do projeto impede a inspeção automatizada da página sem sessão autenticada. A validação visual manual em dispositivos reais continua pendente.

## Estado
As alterações permanecem na branch de correção e na PR, separadas da branch de produção. Nenhuma alteração foi mesclada ou promovida para produção.

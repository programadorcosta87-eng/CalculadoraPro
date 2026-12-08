# Relatório de Auditoria — Calculadora Pro

## Escopo revisado
Interface HTML/CSS/JavaScript, parser, tokenizer, motor matemático, histórico local, cabeçalhos HTTP e fluxo automatizado de testes.

## Correções aplicadas nesta branch
- Parser RPN com sinais unários, precedência e potência associativa à direita.
- Lista permitida de tokens, funções e constantes; validação de entrada, limites e sintaxe.
- Motor sem `eval`/`Function`, com validação de divisão/módulo por zero, domínios e resultados finitos.
- Histórico local com validação e tratamento de indisponibilidade do armazenamento.
- Interface responsiva, teclado físico, botões científicos, acessibilidade básica e visor que não injeta estilos inline (compatível com CSP).
- Cabeçalhos de segurança mantidos em `vercel.json`.
- Testes automatizados com Node.js e GitHub Actions.

## Testes automatizados
Execute `npm test` com Node.js 20 ou superior. A suíte cobre operações, sinais, precedência, funções científicas, entradas malformadas, limites e overflow. A execução CI mais recente verificada nesta auditoria concluiu com sucesso.

## Limitações conhecidas
- A aritmética usa ponto flutuante IEEE 754; não é um sistema de precisão decimal financeira.
- Trigonometria opera em radianos.
- `%` representa resto da divisão.
- O histórico é armazenado apenas no navegador atual.
- Não foi possível confirmar inspeção visual em navegador/dispositivos reais nem validar o deploy de preview nesta etapa.

## Estado
As alterações permanecem na branch de correção e na PR, separadas da branch de produção até a conclusão da validação e revisão final.

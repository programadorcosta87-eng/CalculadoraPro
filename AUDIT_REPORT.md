# Relatório de Auditoria — Calculadora Pro

## Escopo
Revisão estática de HTML, CSS, JavaScript, tokenizer, parser, motor matemático, histórico local, cabeçalhos HTTP e automação de testes.

## Correções presentes nesta branch
- Parser RPN com validação de sequência, sinais unários, precedência e potência associativa à direita.
- Tokenizer com lista permitida de funções, constantes e operadores, validação de números e notação científica.
- Motor matemático sem `eval` ou `Function`, com tratamento de divisão/resto por zero, domínios inválidos e resultados não finitos.
- Proteção contra fatorial acima de 170 e contra tangente em polos numéricos.
- Histórico local com validação dos dados e tratamento de indisponibilidade do armazenamento.
- Interface responsiva, teclado físico, botão de apagar, funções científicas e classes CSS compatíveis com CSP.
- Cabeçalhos de segurança configurados em `vercel.json`.
- Testes automatizados para engine, tokenizer, parser e histórico; CI via GitHub Actions.

## Resultado da validação automatizada\n- GitHub Actions, execução **#43**, commit `78d50b4b0ef561826aaa5368038762bf1294fb53`: **sucesso**; todos os passos, incluindo `npm test`, concluídos.\n- A execução #42 no mesmo commit também concluiu com sucesso.\n- Preview Vercel para o commit `78d50b4b0ef561826aaa5368038762bf1294fb53`: **READY**. Os arquivos HTML, JavaScript, CSS e cabeçalhos foram servidos com HTTP 200.\n- A inspeção automatizada de recursos estáticos não equivale a um teste de interação em navegador real; esse teste manual permanece pendente.\n\n## Como reproduzir a validação
Use Node.js 20 ou superior e execute:

```bash
npm test
```

O GitHub Actions executa o mesmo comando em pushes para `master` e `fix/**`, e em pull requests para `master`.

## Limitações conhecidas
- A aritmética usa ponto flutuante IEEE 754; não é adequada para cálculos financeiros que exijam precisão decimal.
- Trigonometria em radianos.
- `%` significa resto da divisão.
- O histórico fica apenas no armazenamento local do navegador.
- Testes automatizados não substituem validação manual em navegadores e dispositivos reais.
- Se a proteção SSO da Vercel bloquear o preview, não é possível declarar a inspeção visual externa como concluída.

## Estado e escopo de publicação
Este relatório descreve a branch `fix/auditoria-calculadora-pro`, não a versão publicada. A branch principal e a produção permanecem separadas até a revisão e integração explícitas da pull request. Nenhum teste é descrito como executado neste relatório; o resultado atual deve ser conferido no GitHub Actions associado ao commit mais recente.

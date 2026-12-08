# Relatório de Auditoria — Calculadora Pro

## Escopo
Revisão estática de HTML, CSS, JavaScript, tokenizer, parser, motor matemático, histórico local, interface, cabeçalhos HTTP e automação de testes.

## Correções presentes nesta branch
- Parser RPN com validação de sequência, sinais unários, precedência e potência associativa à direita.
- Chamadas de funções exigem seus próprios parênteses; chamadas malformadas são rejeitadas.
- Tokenizer com lista permitida de funções, constantes e operadores, validação de números e notação científica.
- Motor matemático sem `eval` ou `Function`, com tratamento de divisão/resto por zero, domínios inválidos e resultados não finitos.
- Proteção contra fatorial acima de 170 e contra tangente em polos numéricos.
- Histórico local com validação dos dados e tratamento de indisponibilidade do armazenamento.
- Interface responsiva, teclado físico, apagar, limpar, funções científicas, multiplicação implícita entre valores e constantes/funções/parênteses e entrada decimal iniciada por ponto.
- Limite de 1.000 caracteres aplicado também ao texto inserido pela interface.
- CSP reforçada com bloqueio de conexões de rede, objetos, frames, mídia e workers; cabeçalhos adicionais de segurança.
- GitHub Actions usa Node.js 22, permissões mínimas, timeout, cancelamento de execuções antigas e actions fixadas em SHA imutável.

## Testes automatizados
A suíte nativa `node:test` cobre:
- Aritmética básica, precedência, potência associativa à direita e sinais unários.
- Funções científicas, constantes, notação científica, decimais e limites numéricos.
- Entradas inválidas, funções sem parênteses, parênteses desbalanceados e divisão por zero.
- Histórico local, validação de dados, limite de entradas e indisponibilidade de armazenamento.
- Simulação de botões, teclado físico, apagar, limpar, histórico, início de novas contas, decimais e multiplicação implícita na interface.

Execute com Node.js 22 ou superior:

```bash
npm test
```

O GitHub Actions executa o mesmo comando em pushes para `master` e `fix/**`, e em pull requests para `master`.

## Limitações e validações ainda necessárias
- A aritmética usa ponto flutuante IEEE 754; não é adequada para cálculos financeiros que exijam precisão decimal.
- Trigonometria em radianos.
- `%` significa resto da divisão, não porcentagem.
- O histórico fica apenas no armazenamento local do navegador.
- Os testes de interface simulam DOM e eventos; não substituem a inspeção manual em navegadores reais, diferentes tamanhos de tela, leitores de tela e dispositivos móveis.
- A consulta HTTP dos arquivos do preview confirma que os recursos são servidos, mas não comprova, sozinha, o comportamento visual e tátil completo.
- A política de cabeçalhos foi atualizada no projeto; a confirmação de todos os cabeçalhos efetivamente entregues deve ser feita na implantação final.

## Estado e publicação
Este relatório descreve exclusivamente a branch `fix/auditoria-calculadora-pro`. A `master` e a produção permanecem inalteradas até a revisão e integração explícitas da pull request. Não declarar o projeto 100% validado antes da conclusão da CI do commit final e dos testes manuais em navegador/dispositivo real.

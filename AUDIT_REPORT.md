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
- Nomes acessíveis dos botões e semântica ARIA dos elementos de status.

Execute com Node.js 22 ou superior:

```bash
npm test
```

O GitHub Actions executa o mesmo comando em pushes para `master` e `fix/**`, e em pull requests para `master`.

## Validação adicional em navegador e acessibilidade (08/12/2026)
- Clone isolado da branch testado com Node.js 24.22.3: 17 testes aprovados, 0 falhas.
- Chromium headless executado em 9 larguras (280, 320, 360, 375, 390, 414, 768, 1024 e 1280 px): sem overflow horizontal e com os 40 botões renderizados e sem erros JavaScript no console.
- Testes por toque simulado em viewport móvel: 15 funções científicas, constantes, potência associativa à direita, sinais unários, multiplicação implícita, decimais, histórico após recarregar e tratamento de entradas inválidas.
- `npm audit --omit=dev`: zero vulnerabilidades reportadas; o projeto não declara dependências de runtime.
- Testes de segurança no navegador: armazenamento local indisponível sem derrubar a página; conteúdo HTML malicioso gravado no histórico é exibido como texto, sem criar elementos HTML nem executar script; nenhuma requisição externa iniciada pela aplicação.
- axe-core executado em 280, 360 e 1280 px: zero violações automáticas. Foram corrigidos rótulos ARIA inválidos e nomes acessíveis que não continham o texto visível.
- Contraste do botão de ação corrigido: texto branco sobre o azul principal passou de 3,20:1 para 5,38:1; no estado hover, de 2,61:1 para 6,02:1.
- A análise automatizada de contraste sinaliza avaliação incompleta em fundos com gradientes; os pares de texto principais foram também conferidos separadamente. Não houve teste manual com leitor de tela ou aparelho físico.

## Limitações e validações ainda necessárias
- A aritmética usa ponto flutuante IEEE 754; não é adequada para cálculos financeiros que exijam precisão decimal.
- Trigonometria em radianos.
- `%` significa resto da divisão, não porcentagem.
- O histórico fica apenas no armazenamento local do navegador.
- A validação em Chromium headless com emulação de toque não substitui testes em aparelho físico, navegadores adicionais e leitores de tela (TalkBack/VoiceOver).
- O preview Vercel do commit auditado está protegido por SSO; a tentativa de acesso HTTP anônimo redirecionou para autenticação. O código foi executado localmente no sandbox a partir da branch auditada.
- A resposta HTTP da produção ainda reflete a configuração de cabeçalhos da versão atualmente publicada; a CSP mais restritiva desta branch só entrará em produção após a integração explícita da PR.
- A política de cabeçalhos foi atualizada no projeto; a confirmação de todos os cabeçalhos efetivamente entregues deve ser feita na implantação final.

## Estado e publicação
Este relatório descreve exclusivamente a branch `fix/auditoria-calculadora-pro`. A `master` e a produção permanecem inalteradas até a revisão e integração explícitas da pull request. Não declarar o projeto 100% validado antes da conclusão da CI do commit final e dos testes manuais em navegador/dispositivo real.


## Funcionalidades adicionais antes da publicação
- Alternância RAD/DEG no visor, aplicada às funções trigonométricas diretas e inversas; modo RAD permanece como padrão.
- Tecla ANS para inserir o último resultado na expressão atual.
- Botão de modo angular com nome acessível dinâmico e estado `aria-pressed`.
- Testes automatizados adicionais para conversões angulares e reutilização do último resultado. A execução inicial da CI identificou um erro de sintaxe na expressão regular da nova tecla ANS; corrigido antes da próxima execução.

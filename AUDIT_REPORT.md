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
- Alternância de unidades angulares, reutilização do último resultado e operações de memória.

Execute com Node.js 22 ou superior:

```bash
npm test
```

O GitHub Actions executa o mesmo comando em pushes para `master` e `fix/**`, e em pull requests para `master`.

## Validação adicional em navegador e acessibilidade (08/12/2026)
- Clone isolado da versão anterior da branch testado com Node.js 24.22.3: 17 testes aprovados, 0 falhas. A suíte foi ampliada posteriormente; consulte o resultado da CI do commit mais recente.
- Chromium headless executado na versão anterior em 9 larguras (280, 320, 360, 375, 390, 414, 768, 1024 e 1280 px): sem overflow horizontal e sem erros JavaScript no console. A versão atual passou a renderizar 45 botões; a validação visual completa dessa nova grade ainda está pendente.
- Testes por toque simulado em viewport móvel: 15 funções científicas, constantes, potência associativa à direita, sinais unários, multiplicação implícita, decimais, histórico após recarregar e tratamento de entradas inválidas.
- `npm audit --omit=dev`: zero vulnerabilidades reportadas; o projeto não declara dependências de runtime.
- Testes de segurança no navegador: armazenamento local indisponível sem derrubar a página; conteúdo HTML malicioso gravado no histórico é exibido como texto, sem criar elementos HTML nem executar script; nenhuma requisição externa iniciada pela aplicação.
- axe-core executado em 280, 360 e 1280 px: zero violações automáticas. Foram corrigidos rótulos ARIA inválidos e nomes acessíveis que não continham o texto visível.
- Contraste do botão de ação corrigido: texto branco sobre o azul principal passou de 3,20:1 para 5,38:1; no estado hover, de 2,61:1 para 6,02:1.
- A análise automatizada de contraste sinaliza avaliação incompleta em fundos com gradientes; os pares de texto principais foram também conferidos separadamente. Não houve teste manual com leitor de tela ou aparelho físico.

## Limitações e validações ainda necessárias
- A aritmética usa ponto flutuante IEEE 754; não é adequada para cálculos financeiros que exijam precisão decimal.
- Trigonometria usa RAD como padrão, com alternância RAD/DEG para funções trigonométricas diretas e inversas.
- `%` é pós-fixo e aplica porcentagem contextual: em multiplicação/divisão converte o operando em fração; em soma/subtração calcula a taxa sobre o valor à esquerda. O resto da divisão não é exposto por uma tecla nesta versão.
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


## Melhorias visuais e funcionais — memória de cálculo (08/12/2026)
- Adicionadas as teclas MC, MR, M+ e M-.
- M+ e M- armazenam o resultado atual ou avaliam a expressão em edição, respeitando a unidade angular selecionada.
- MR insere o valor armazenado na expressão com multiplicação implícita quando necessário; MC limpa a memória.
- Indicador M no visor informa de forma acessível quando há valor armazenado. A memória é mantida apenas durante a sessão atual e não é gravada no armazenamento local.
- Ajustes visuais para distinguir as teclas de memória e preservar a legibilidade em telas estreitas.
- Teste de interface adicionado para armazenar, recuperar, subtrair, limpar e consultar memória vazia.
- CI do commit `5bd3c6a205b06e96b4dd4ff6ba52ad91ca46c308`: workflow `Tests` concluído com sucesso. A validação visual em navegador e a atualização do preview ainda precisam ser confirmadas.


## Histórico interativo — 09/12/2026
- Painel expansível de histórico com contagem de registros.
- Cada item pode restaurar a expressão original para edição e novo cálculo.
- Exclusão individual de registros; a limpeza completa continua disponível.
- Registros continuam limitados a 10 e validados na leitura do armazenamento local.
- Ações usam botões com nomes acessíveis e conteúdo inserido por `textContent`.
- Testes de interface adicionados para abertura, recuperação de expressão, fechamento e exclusão individual.
- Recursos científicos, tecla ANS e memória MC/MR/M+/M- foram preservados.
- CI no commit `b15de43cd4cf067625de2788c2123766135f4bea`: 23 testes aprovados, 0 falhas.


## Correção de apresentação numérica — 09/12/2026
- A interface agora formata valores finitos com até 15 algarismos significativos, eliminando resíduos binários visíveis como `0.30000000000000004`.
- O valor interno IEEE 754 não é arredondado: operações encadeadas, ANS, memória e histórico preservam o número calculado original.
- O visor, a cópia do resultado e a apresentação do histórico usam a mesma formatação.
- Teste de interface cobre `0.1 + 0.2 = 0.3` e encadeamento subsequente sem perda da representação interna.


## Auditoria complementar — correção de overflow da memória (10/12/2026)
- A revisão do fluxo M+/M- encontrou uma condição de falha: o código gravava o novo valor na memória antes de verificar se a soma permanecia finita. Um overflow poderia deixar a memória em estado inválido.
- Corrigido em `js/main.js`: o próximo valor é calculado em variável temporária, validado com `Number.isFinite` e só então confirmado. Em caso de overflow, o valor anterior permanece intacto.
- Adicionado teste de regressão em `tests/ui.test.js`: acumula 24 vezes `170!`, tenta ultrapassar o limite com M+ e confirma que MR ainda recupera o último valor finito.
- A documentação de limitações foi alinhada à semântica contextual de porcentagem implementada no motor.
- GitHub Actions no commit `42adc392213216be2b322b76197a9070948dec3`: **27 testes aprovados, 0 falhas**. O teste de regressão de overflow da memória passou. A implantação Vercel da branch também concluiu em estado `READY`; o Preview segue protegido por SSO. A branch permanece isolada; nenhuma publicação em produção foi feita.


## Revisão sênior complementar — persistência resiliente e revisão independente (10/12/2026)
### Perspectivas de revisão executadas
- **Arquitetura:** fluxo HTML → interface → tokenizer → parser RPN → motor matemático; histórico isolado em módulo próprio e sem dependências de runtime externas.
- **Segurança:** revisão dos pontos de entrada, allowlist do tokenizer, ausência de `eval`/`Function`, uso de `textContent` para conteúdo de histórico/visor, armazenamento local validado e cabeçalhos CSP/HSTS/nosniff/Referrer-Policy/Permissions-Policy/X-Frame-Options.
- **Testes:** revisão de cobertura matemática, interface, teclado, memória, histórico e cenários de falha de armazenamento.
- **Código/UX:** revisão dos retornos de persistência para que o usuário não receba a impressão de que o histórico foi salvo ou apagado quando o navegador bloqueia a operação.
### Problema adicional confirmado
- A interface ignorava os retornos booleanos de `addEntry`, `clearHistory` e `removeHistoryEntry`. Em quota excedida ou armazenamento bloqueado, o cálculo funcionava, mas a interface não explicava que o histórico não foi salvo/removido.
### Correção implementada
- `js/main.js` agora informa, por região acessível de status, quando não consegue salvar, limpar ou remover entradas do histórico. O resultado matemático continua disponível mesmo se o armazenamento falhar.
- `tests/ui.test.js` inclui dois testes de regressão: quota excedida ao salvar e armazenamento bloqueado ao limpar.
### Validação
- GitHub Actions, run #184, commit `1bcc3995f2008c2c89ae5e6596402dbf9d1eeaef`: **29 testes aprovados, 0 falhas**.
- Preview Vercel do commit `1bcc3995f2008c2c89ae5e6596402dbf9d1eeaef`: estado `READY`. O endereço segue protegido por SSO; não alegar validação manual do deployment autenticado.
- A correção anterior de overflow de memória também está coberta pela suíte.
### Limites da revisão
- As quatro perspectivas acima foram executadas como revisões separadas nesta sessão; não houve agentes externos/subagentes independentes disponíveis para delegação, portanto não atribuir a eles resultados.
- Não foi possível executar novamente Chromium no deployment protegido por SSO nem validar em aparelho físico/leitor de tela nesta rodada.
- Não há dependências npm de runtime declaradas; `npm audit` sem lockfile completo não substitui uma análise de dependências transitivas. A auditoria anterior registrou zero vulnerabilidades reportadas, mas não há SBOM/lockfile para atestar cadeia de suprimentos.
- A produção permanece no deployment antigo e não recebeu estas alterações.


## Revisão de acessibilidade e teclado — 10/12/2026
- **Falha confirmada:** o listener global de teclado interceptava Enter mesmo quando o foco estava em botões da interface. Isso podia competir com a ativação nativa de controles via teclado.
- **Correção:** o listener agora ignora botões, links e summary, além de campos de formulário e elementos editáveis. Os controles mantêm a ativação nativa do navegador.
- **Regressão:** teste de interface garante que Enter com foco em botão não seja convertido em cálculo nem cancele o evento nativo.
- **CI:** commit de código `f05b768a2935c4531e1049e58bbaa34efc0c912d`, run #185, **30 testes aprovados, 0 falhas**.
- **Vercel:** Preview do mesmo commit em estado `READY`. O alias de Preview continua com proteção SSO, portanto o estado READY confirma build/deploy, não teste manual autenticado.

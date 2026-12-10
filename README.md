# Calculadora Pro

Calculadora científica para navegador, com interface responsiva, operações aritméticas, funções matemáticas e histórico local.

**Aplicação:** https://calculadora-pro-dun.vercel.app/

## Recursos
- Operações: adição, subtração, multiplicação, divisão, porcentagem e potência.
- Parênteses e sinais unários.
- Funções: raiz quadrada e cúbica, fatorial, logaritmos, trigonométricas, trigonométricas inversas, hiperbólicas e valor absoluto.
- Constantes `pi` e `e`; alternância trigonométrica entre graus (DEG) e radianos (RAD).
- Tecla `ANS` para reutilizar o último resultado em uma nova expressão ou operação encadeada.
- Ações para copiar a expressão atual ou o último resultado, com confirmação acessível no visor.
- Resultados exibidos com até 15 algarismos significativos para evitar artefatos de ponto flutuante, preservando a precisão interna nas operações seguintes.
- Teclado na tela e entrada por teclado físico.
- Histórico local com consulta, reutilização de expressões e exclusão individual dos cálculos.
- Memória de cálculo da sessão: MC, MR, M+ e M-.
- Parser próprio: a entrada não é executada com `eval` ou `Function`.

## Como usar
Abra a aplicação no navegador e toque nos botões ou use o teclado físico. Pressione `Enter` ou `=` para calcular, `Escape` para limpar e `Backspace` para apagar o último caractere. O botão **Clear Hist** apaga o histórico local.

## Desenvolvimento e testes
Requer Node.js 22 ou superior.

```bash
npm test
```

Os testes usam o executor nativo `node:test` e cobrem o motor matemático, tokenizer/parser, histórico e interações da interface simuladas; não é necessário instalar dependências.

## Estrutura
- `index.html`: estrutura da aplicação.
- `css/style.css`: interface e responsividade.
- `js/main.js`: interação, teclado e atualização do visor.
- `js/tokenizer.js`: validação e tokenização da expressão.
- `js/parser.js`: análise sintática e conversão para RPN.
- `js/engine.js`: execução segura das operações.
- `js/history.js`: histórico no armazenamento local.
- `tests/`: testes automatizados.
- `.github/workflows/tests.yml`: execução dos testes no GitHub Actions.
- `vercel.json`: cabeçalhos HTTP de segurança.

## Limitações matemáticas
Os cálculos usam números de ponto flutuante IEEE 754 (não indicados para contabilidade ou precisão decimal financeira). A trigonometria usa radianos por padrão, com opção DEG para graus. A tecla `%` aplica porcentagem contextual: `200*10%` resulta em `20`, `200+10%` em `220` e `200-10%` em `180`. O histórico pertence ao navegador e dispositivo usados.

## Privacidade
Consulte [PRIVACY.md](PRIVACY.md) para saber quais dados são processados localmente e quais metadados podem ser tratados pela infraestrutura de hospedagem.

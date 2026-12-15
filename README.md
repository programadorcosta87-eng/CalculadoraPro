# Calculadora Pro

Calculadora científica web desenvolvida com **HTML, CSS e JavaScript puro (ES modules)**. O projeto reúne uma interface responsiva, operações matemáticas e um mecanismo próprio de interpretação e avaliação de expressões.

Este repositório apresenta a implementação, a organização dos módulos e algumas decisões técnicas do projeto.

## Demonstração

**Acesse a aplicação:** [Calculadora Pro — versão online](https://calculadora-pro-dun.vercel.app/)

## Funcionalidades

- Operações aritméticas: adição, subtração, multiplicação e divisão.
- Potenciação, porcentagem e uso de parênteses.
- Suporte a números negativos e precedência de operadores.
- Funções: raiz quadrada, seno, cosseno, tangente, logaritmo, logaritmo natural, valor absoluto e fatorial.
- Constantes matemáticas π e *e*.
- Notação numérica brasileira, com ponto para agrupamento de milhares e vírgula decimal.
- Entrada por teclado físico e pelos botões da interface.
- Colagem de números e expressões.
- Histórico local dos cálculos, com opção para limpar os registros.

As funções trigonométricas trabalham em radianos. O operador de porcentagem interpreta `a % b` como `a%` de `b`.

## Implementação

O processamento de expressões é dividido em etapas:

1. **Tokenização:** identifica números, operadores, funções e constantes permitidos.
2. **Análise sintática:** converte a expressão para notação pós-fixa (RPN) usando o algoritmo Shunting-yard.
3. **Avaliação:** calcula o resultado a partir da sequência RPN.

O mecanismo utiliza uma lista explícita de operadores, funções e constantes, sem recorrer a `eval()` ou `new Function()`. Também contém validações para entradas inválidas, operações fora do domínio matemático e limites de processamento.

O histórico é mantido no `localStorage` do navegador e limitado aos 20 registros mais recentes.

## Tecnologias

- **HTML5** — estrutura da aplicação.
- **CSS3** — layout, identidade visual e adaptação a telas menores.
- **JavaScript (ES modules)** — interface, tokenização, análise e avaliação matemática.
- **Web Storage API** — persistência local do histórico.

O projeto não exige framework, etapa de build ou dependências de runtime.

## Executar localmente

É necessário ter Python ou Node.js instalado para iniciar um servidor HTTP estático.

Com Python:

```bash
python -m http.server 8080
```

Ou, com Node.js e npx:

```bash
npx serve .
```

Depois, acesse [http://localhost:8080](http://localhost:8080).

## Estrutura do repositório

```text
CalculadoraPro/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── engine.js
│   ├── parser.js
│   ├── tokenizer.js
│   └── history.js
├── vercel.json
├── DOCS_MATH.md
├── PRIVACY.md
├── AUDIT_REPORT.md
└── README.md
```

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Estrutura principal da interface. |
| `css/style.css` | Estilos e comportamento visual responsivo. |
| `js/main.js` | Controles da interface, teclado, formatação e colagem. |
| `js/tokenizer.js` | Reconhecimento e validação dos tokens. |
| `js/parser.js` | Conversão da expressão para RPN. |
| `js/engine.js` | Avaliação matemática e formatação dos resultados. |
| `js/history.js` | Leitura, gravação e limpeza do histórico local. |
| `vercel.json` | Configuração de cabeçalhos HTTP de segurança para deploy na Vercel. |

## Segurança e privacidade

- A avaliação das expressões não utiliza execução dinâmica de código por `eval` ou `Function`.
- O tokenizer aceita apenas operadores, funções, constantes e formatos numéricos reconhecidos.
- Há limites de tamanho para expressões, números, profundidade de parênteses e cálculo de fatorial.
- O histórico fica no armazenamento local do navegador; os cálculos são processados no próprio dispositivo.
- O arquivo `vercel.json` configura cabeçalhos como Content Security Policy, HSTS, proteção contra incorporação em frames e política de permissões para a Vercel.

Consulte [PRIVACY.md](PRIVACY.md) para os detalhes descritos sobre armazenamento e privacidade.

## Documentação

- [DOCS_MATH.md](DOCS_MATH.md) — detalhes do motor matemático, precisão numérica e regras das operações.
- [AUDIT_REPORT.md](AUDIT_REPORT.md) — registro de problemas identificados e correções documentadas.
- [PRIVACY.md](PRIVACY.md) — informações sobre dados e armazenamento local.

---

Projeto de portfólio para demonstração de desenvolvimento web com JavaScript, lógica de programação, organização modular e tratamento de expressões matemáticas.

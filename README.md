# Calculadora Pro

Calculadora científica web com motor **seguro** (sem `eval`), notação brasileira, interface premium e histórico local.

Feita para uso diário e para demonstrar qualidade de código a recrutadores.

---

## Demonstração

> Após o deploy (Vercel, Netlify ou GitHub Pages), coloque o link aqui:
>
> **Live:** _https://seu-dominio.vercel.app_

### Teste rápido

```text
√(16)+n!(4)×(sin(π÷2)+cos(0))−log(100)+abs(−3)^2+10%50
```

**Resultado esperado:** `64`

---

## Destaques

| Área | O que entrega |
|------|----------------|
| **Segurança** | Tokenizer com whitelist, parser Shunting-yard, avaliação em RPN — zero `eval` / `Function` |
| **Notação BR** | Milhar com `.`, decimal com `,` — formatação **ao digitar** (`100000` → `100.000`) |
| **UX** | Tema dark, teclado físico, botão **Colar** no visor, histórico em `localStorage` |
| **Matemática** | `+ − × ÷ ^ %`, `√`, `sin cos tan`, `log ln`, `abs`, `n!`, `π`, `e` |
| **Deploy** | `vercel.json` com CSP, HSTS, `X-Frame-Options` e demais headers |

---

## Funcionalidades

- **Porcentagem:** `10%1000` = `100` (10% de 1000)
- **Precedência e associatividade:** `2+3×4` = 14 · `2^3^2` = 512 (direita)
- **Unary minus:** `-5`, `2×−3`, `−(2+3)`
- **Auto-fecha parênteses** ao pressionar `=`
- **Colar:** clique no visor → **Colar**, ou `Ctrl/Cmd+V` (aceita número ou expressão)
- **Trigonometria em radianos:** `sin(π÷2)` = 1
- **Erros claros:** divisão por zero, domínio inválido, fatorial inválido, etc.

---

## Como rodar localmente

Qualquer servidor estático na raiz do projeto:

```bash
# Python
python -m http.server 8080

# Node (se tiver)
npx serve .
```

Abra `http://localhost:8080`.

### Deploy

- **Vercel / Netlify:** importe o repositório; a raiz já é estática.
- **GitHub Pages:** publique a branch `master` (ou a pasta de build, se houver).

O arquivo `vercel.json` já define headers de segurança para a Vercel.

---

## Estrutura do projeto

```text
├── index.html          # Shell da UI
├── css/style.css       # Tema dark + layout
├── js/
│   ├── main.js         # UI, formatação BR, colar, teclado
│   ├── engine.js       # Avaliação RPN + formatResult (pt-BR)
│   ├── parser.js       # Infix → RPN (Shunting-yard)
│   ├── tokenizer.js    # Léxico + números BR
│   └── history.js      # Histórico em localStorage
├── vercel.json         # Headers de segurança
├── DOCS_MATH.md        # Detalhes do motor matemático
├── PRIVACY.md          # Privacidade
└── AUDIT_REPORT.md     # Notas de auditoria
```

---

## Stack e decisões técnicas

- **Vanilla JS (ES modules)** — sem bundler obrigatório, fácil de auditar
- **Parser próprio** — expressão → tokens → RPN → resultado
- **Sem dependências de runtime** — menos superfície de ataque e deploy simples
- **Acessibilidade** — `aria-label` nos botões, `aria-live` no visor

---

## Privacidade

Nenhum cálculo ou histórico é enviado a servidor. O histórico fica só no navegador (`localStorage`). Veja [PRIVACY.md](PRIVACY.md).

---

## Licença

Projeto pessoal de portfólio. Uso do código sob permissão do autor, salvo indicação em contrário no repositório.

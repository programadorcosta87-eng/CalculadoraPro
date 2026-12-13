# Calculadora Pro

Calculadora científica web com motor matemático **seguro** (sem `eval`), interface premium, histórico persistente e suporte completo a teclado.

Ideal para uso diário e para demonstração a recrutadores.

## Destaques

- **Segurança**: tokenizer com whitelist, parser Shunting-yard, avaliação em RPN — nenhum `eval` / `Function`.
- **Precisão**: tratamento de domínio (raiz negativa, log ≤ 0, divisão por zero, fatorial), formatação que reduz ruído de ponto flutuante.
- **UX**: design dark moderno, botões acessíveis (`aria-label`), teclado físico, histórico em `localStorage`.
- **Funções**: `+ − × ÷ ^ %`, `√`, `sin cos tan`, `log ln`, `abs`, `n!`, constantes `π` e `e`.
- **Deploy**: headers de segurança via `vercel.json` (CSP, HSTS, X-Frame-Options, etc.).

## Como rodar

Basta servir a pasta (qualquer servidor estático):

```bash
# Exemplo com Python
python -m http.server 8080
# Abra http://localhost:8080
```

Ou faça deploy na Vercel / Netlify / GitHub Pages.

## Estrutura

```
├── index.html
├── css/style.css
├── js/
│   ├── main.js       # UI e eventos
│   ├── engine.js     # Avaliação RPN
│   ├── parser.js     # Infix → RPN
│   ├── tokenizer.js  # Lexical analysis
│   └── history.js    # localStorage
├── vercel.json       # Headers de segurança
├── DOCS_MATH.md
├── PRIVACY.md
└── AUDIT_REPORT.md
```

## Observações matemáticas

- Funções trigonométricas usam **radianos** (`sin(pi/2) = 1`).
- Fatorial aceita apenas inteiros ≥ 0 (até 170).
- Unary minus é suportado (`-5`, `2*-3`, `(-4)`).

## Privacidade

Nenhum dado é enviado a servidores. O histórico fica apenas no navegador. Veja [PRIVACY.md](PRIVACY.md).

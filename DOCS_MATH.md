# Documentação do Motor Matemático - Calculadora Pro

## 1. Precisão Numérica
A **Calculadora Pro** utiliza o padrão IEEE 754 (Double Precision) do JavaScript.
*   **Limite Seguro:** `Number.MAX_SAFE_INTEGER` (2^53 - 1).
*   **Precisão Decimal:** Aproximadamente 15-17 dígitos significativos.
*   **Mitigação:** `formatResult()` arredonda ruído típico de ponto flutuante (ex.: `0.1 + 0.2` → `0.3`).

## 2. Limites de Segurança (Anti-DoS)
*   **Comprimento da Expressão:** Máximo de 1000 caracteres.
*   **Dígitos por Número:** Máximo de 20 dígitos.
*   **Aninhamento de Parênteses:** Máximo de 20 níveis de profundidade.
*   **Fatorial:** Calculado para `n <= 170` (inteiros ≥ 0).

## 3. Tratamento de Domínios
*   **Divisão por zero:** erro explícito.
*   **Raiz de negativo:** erro de domínio (números reais).
*   **Logaritmos:** requerem argumentos > 0.
*   **Unary minus:** suportado (`-5`, `2*-3`, `--5`).
*   **Potência `^`:** associativa à direita (`2^3^2` = 512).

## 4. Funções trigonométricas
Operam em **radianos**. Exemplo: `sin(pi/2)` = 1.

## 5. Operador `%` (porcentagem)
`a % b` significa **a% de b**, ou seja `(a / 100) * b`.

Exemplos: `10%1000 = 100`, `20%1000 = 200`, `50%200 = 100`.

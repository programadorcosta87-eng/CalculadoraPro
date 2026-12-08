# Documentação do Motor Matemático - Calculadora Pro

## 1. Precisão Numérica
A **Calculadora Pro** utiliza o padrão IEEE 754 (Double Precision) do JavaScript.
*   **Limite Seguro:** `Number.MAX_SAFE_INTEGER` (2^53 - 1).
*   **Precisão Decimal:** Aproximadamente 15-17 dígitos significativos.
*   **Limitação Conhecida:** Como toda implementação binária de ponto flutuante, operações como `0.1 + 0.2` podem resultar em pequenas imprecisões (`0.30000000000000004`).

## 2. Limites de Segurança (Anti-DoS)
*   **Comprimento da Expressão:** Máximo de 1000 caracteres.
*   **Dígitos por Número:** Máximo de 20 dígitos.
*   **Aninhamento de Parênteses:** Máximo de 20 níveis de profundidade.
*   **Fatorial:** Calculado para `n <= 170`. Valores superiores retornam `Infinity` (limite da linguagem) e são tratados como estouro de limite.

## 3. Tratamento de Domínios
*   **Divisão por zero:** Lança erro "Divisão por zero".
*   **Raiz de negativo:** Lança erro "Domínio Inválido" (cálculos em números reais).
*   **Logaritmos:** Requerem argumentos > 0.
*   **Overflow/Underflow:** Qualquer operação que resulte em um valor não finito (`Infinity` ou `NaN`) é interceptada e reportada como erro de limite ou validade.

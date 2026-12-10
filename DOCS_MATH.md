# Documentação do Motor Matemático — Calculadora Pro

## Precisão numérica
A calculadora utiliza números JavaScript (IEEE 754, ponto flutuante de dupla precisão). Em geral, há cerca de 15–17 dígitos significativos. Os cálculos internos preservam a precisão IEEE 754; a interface apresenta até 15 algarismos significativos para evitar resíduos binários visíveis (por exemplo, exibe `0.1 + 0.2` como `0.3`). O valor interno completo continua disponível para operações encadeadas.

## Limites e proteção
- Expressão: até 1.000 caracteres.
- Cada literal numérico: até 24 caracteres, incluindo notação científica (por exemplo, `1.2e-7`).
- Parênteses aninhados: até 20 níveis.
- Fatorial: inteiro não negativo até 170; acima disso a operação é rejeitada.
- Somente operadores, funções e constantes explicitamente permitidos são aceitos.
- A avaliação é feita por tokenizer, parser e pilha RPN, sem `eval` ou `Function`.

## Operadores e convenções
- `+`, `-`, `*`, `/`: operações aritméticas.
- `%`: operador percentual pós-fixo. Em multiplicação/divisão, converte o valor anterior em fração (por exemplo, `200*10%` resulta em `20`); em soma/subtração, calcula a porcentagem sobre o valor à esquerda (por exemplo, `200+10%` resulta em `220` e `200-10%` em `180`).
- O resto da divisão não é atribuído à tecla `%` nesta versão.
- `^`: potência, associativa à direita.
- Trigonometria: modo RAD (radianos) por padrão ou DEG (graus), selecionável no visor.
- Funções inversas (`asin`, `acos`, `atan`) retornam o resultado na unidade angular selecionada.
- Funções hiperbólicas continuam usando seus argumentos matemáticos usuais, sem conversão angular.

## Domínios
- Divisão por zero é rejeitada.
- Raiz quadrada de número negativo é rejeitada (aritmética real).
- `log` e `ln` exigem argumento positivo.
- Resultados não finitos (`Infinity`/`NaN`) são rejeitados.

# Política de Privacidade — Calculadora Pro

A Calculadora Pro foi projetada para realizar os cálculos no próprio navegador.

## Expressões e histórico
- As expressões digitadas e os resultados são processados localmente pelo JavaScript da aplicação.
- O histórico recente é salvo no `localStorage` do navegador para que possa ser recuperado em visitas posteriores no mesmo navegador.
- O histórico não é enviado pela aplicação a um serviço remoto.
- O usuário pode apagar o histórico pelo botão **Clear Hist**. Limpar os dados do site no navegador também remove esse armazenamento.

Não digite senhas, dados bancários ou outras informações confidenciais na calculadora.

## Infraestrutura de hospedagem
A aplicação é hospedada na Vercel. Como em qualquer serviço web, a infraestrutura de hospedagem e a rede podem processar metadados técnicos de acesso (por exemplo, endereço IP, horário, navegador e registros de requisição) para entrega, segurança e diagnóstico. Esses metadados são distintos das expressões e resultados calculados; esta aplicação não os lê nem os utiliza no motor matemático.

## Conexões externas
O código da aplicação não precisa enviar expressões ou resultados para APIs externas. O navegador precisa acessar o domínio de hospedagem para carregar os arquivos da aplicação.

## Armazenamento e controle
O histórico fica no armazenamento local do navegador e pode ser apagado pelo usuário a qualquer momento. A disponibilidade do armazenamento depende das configurações e permissões do navegador.

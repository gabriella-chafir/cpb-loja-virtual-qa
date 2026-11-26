# 7. Uso de IA

## Usei IA? Sim.

### Quais ferramentas e em quais etapas

| Ferramenta | Etapas |
|---|---|
| **Claude Code** (app desktop do Claude, modelo Claude Opus) | Leitura do PDF; exploração da API e da tela; rascunho de riscos, perguntas ao PO, premissas, cenários, observações e documentação; escrita do código de automação seguindo a estrutura que defini |
| **Navegador controlado pela IA, via MCP** (navegador interno do app do Claude e extensão Claude in Chrome) | Exploração da tela: comparação da lista, do detalhe e da busca entre tela e API; casos-limite do carrinho; prints de evidência; acesso ao `/checkout` sem login (OBS-06) |
| **Claude dentro do VS Code** | Revisão independente do projeto, como uma segunda opinião sobre o que a outra IA produziu |
| **Eu, sem IA** | Definição, montagem e organização da estrutura do projeto (pastas, camadas e padrões), com base em boas práticas de automação e no **Page Object Model** pedido no desafio. Eu passei essa estrutura para a IA, ela escreveu o código conforme o que solicitei, e eu analisei e revisei o resultado; testes exploratórios no site, para entender a plataforma; compra de ponta a ponta manual (a IA não preenche cartão nem senha em site de terceiros); execução dos testes no meu computador; confirmação manual do bug da fatura; revisão de tudo o que foi produzido; decisões sobre o que manter, mudar e entregar |

### Usei alguma skill, agente ou instrução própria?

**Sim, criei uma skill própria: `padroes-automacao`** (`.claude/skills/padroes-automacao/SKILL.md`).

Como funciona:
- Os padrões do projeto estão escritos em [docs/PADROES.md](PADROES.md): estrutura de pastas, nomes, regras de dados, seletores, esperas, API, smoke × regressão × falha esperada, data-driven e checklist de revisão.
- A skill é acionada sempre que alguém pede à IA para criar, alterar ou revisar código em `cypress/`. Ela obriga a IA a:
  1. ler o `PADROES.md` antes de escrever;
  2. seguir o padrão, e perguntar em vez de inventar um padrão novo;
  3. rodar `typecheck`, `lint` e `format`;
  4. devolver um relatório com o checklist, apontando arquivo e linha de cada desvio.
- O `CLAUDE.md` na raiz aponta para a skill, para qualquer sessão de IA no repositório começar sabendo disso. Para pessoas, o `PADROES.md` é o guia de contribuição.

Assim, quem mexer no projeto depois (eu, outra pessoa ou outra IA) segue o mesmo padrão, e a revisão vira uma lista objetiva em vez de opinião.

Além da skill, a IA usou **conectores MCP** para controlar o navegador (ver tabela acima): assim ela conseguia abrir as páginas, ler a tela e compará-la com a API, em vez de só supor o comportamento. O trabalho foi em conversa, com instruções claras desde o início:
- seguir a estrutura e os padrões que eu defini para o projeto;
- explicar cada decisão passo a passo, para eu entender e conseguir defender;
- seguir as regras do ambiente do PDF (dados fictícios, prefixo `QA_`, e-mail único, limpeza ao final);
- não inventar requisitos que não estivessem no PDF.

Também usei **duas IAs com papéis separados**: uma produzia e a outra revisava. A regra era só uma mexer no mesmo arquivo por vez.

## O que a IA errou ou não entendeu, e como percebi e corrigi

| # | O que aconteceu | Como foi percebido | Correção |
|---|---|---|---|
| 1 | A IA começou descrevendo de memória como a API se comportava | Antes de automatizar, cada afirmação foi conferida com chamadas reais à API | A conferência revelou uma coisa que não estava prevista: a página de "site sobrecarregado" no lugar do JSON. Virou tratamento no código e a OBS-13 |
| 2 | A IA sugeriu um e-mail de teste fixo (`qa_gabi_1@example.com`), contrariando a regra do PDF de e-mail único por execução | O cadastro deu erro 500 por e-mail duplicado | Passei a usar data e hora no e-mail; a automação usa timestamp + aleatório |
| 3 | Um script de exploração deixou o carrinho do navegador quebrado, e a IA demorou a perceber que o problema eram os próprios dados do teste | Os resultados ficaram incoerentes (carrinho sempre vazio) | Cada caso foi repetido com uma sessão limpa. Lição aplicada na automação: cada teste com a sua própria sessão |
| 4 | Erro de código: uma função misturava comando assíncrono do Cypress com retorno direto (`cy.then`) | Eu rodei o teste e vi o erro na tela | Corrigido com `cy.wrap`; afetava todos os testes que sorteiam produto |
| 5 | Erro de seletor: os testes liam o carrinho e a lista de produtos **sempre vazios** | **Dois testes de falha esperada passaram** (quantidade 0 e -1) sem ninguém ter corrigido o bug. Isso indicava problema no teste, não no site | Seletores corrigidos; a falha esperada voltou a falhar pelo motivo certo |
| 6 | A IA presumiu que a API validava o e-mail primeiro, mas ela valida o "name" antes | O teste CT-A05 falhou com outra mensagem | O teste passou a mandar todos os campos menos o e-mail |
| 7 | A "fatura com total 0" foi tratada como bug confirmado antes de ser reproduzida | Na automação, a fatura saiu correta | Investigamos e vimos que o valor vai no endereço. Testei `/download_invoice/1` manualmente e confirmei o bug real, que era **mais grave** (fatura falsificável, OBS-02) |
| 8 | A IA atribuiu a origem errada a dois arquivos `.csv` que não pertenciam ao projeto | A revisão feita pelo Claude do VS Code listou os arquivos, sem apagar | Os arquivos foram movidos para fora do repositório |
| 9 | O comando que roda tudo (`cypress run`) travou no meu computador, tanto no terminal da IA quanto no meu | Nenhum resultado depois de vários minutos | Rodamos pelo modo visual ("Run all specs"), com cada teste gravando o resultado num arquivo para a análise |

**Um erro meu que a IA pegou:** o autocompletar do navegador colocou meu nome real em dois cadastros de teste. A IA conferiu pela API, me alertou, e eu apaguei as contas. A remoção foi confirmada pela API.

## O que revisei ou reescrevi antes de entregar

- **Executei toda a suíte no meu computador** várias vezes e foi assim que apareceram os erros 4 e 5 acima.
- **Fiz manualmente a compra de ponta a ponta** e a confirmação do bug da fatura pela URL.
- **Questionei as decisões** antes de aceitar. Por exemplo: por que automatizar testes que falham, por que criar a conta pela API, quais seletores seguir na falta de `data-testid`.
- **Pedi a revisão por uma segunda IA** e a varredura do projeto atrás de arquivos estranhos e dados sensíveis.
- **Conferi se o código seguia a estrutura que defini** e pedi ajustes onde não seguia (ex.: separar comandos de criação e de limpeza de dados).
- **Pedi a limpeza dos comentários do código**, para deixar o código mais limpo.

## Como conduzi a IA (resumo)

- **Evidência, não opinião:** toda afirmação sobre o sistema foi confirmada com requisição, print ou teste.
- **Papéis separados:** uma IA produzindo, outra revisando, e eu decidindo.
- **Desconfiar de resultado bom demais:** uma falha esperada que passa é sinal de teste quebrado (item 5).
- **Limites claros:** a IA não digitou senha nem cartão em site de terceiros, e dado real nunca entrou nos testes.

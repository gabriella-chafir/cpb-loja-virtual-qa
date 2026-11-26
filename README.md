# Desafio Prático QA: Loja Virtual

[![Testes automatizados](https://github.com/gabriella-chafir/cpb-loja-virtual-qa/actions/workflows/cypress.yml/badge.svg)](https://github.com/gabriella-chafir/cpb-loja-virtual-qa/actions/workflows/cypress.yml)

📊 **Dashboard com os resultados:** https://gabriella-chafir.github.io/cpb-loja-virtual-qa/

Avaliação de um módulo de loja virtual entregue por um fornecedor, para decidir **se a entrega pode ser aceita** e **o que volta para correção**.

Sistema avaliado: [Automation Exercise](https://www.automationexercise.com/) (tela + [API](https://automationexercise.com/api_list)).
Automação com [Cypress](https://www.cypress.io/) + **TypeScript**, cobrindo tela (E2E) e API.

## Resultado em uma frase

**Recomendação: não aceitar a entrega como está.** Foram registradas **22 observações** (3 críticas e 4 altas). As críticas: a API expõe dados pessoais de qualquer cliente só com o e-mail, a fatura pode ser gerada com qualquer valor pela URL e uma quantidade negativa no carrinho reduz o valor a pagar no checkout. Detalhes em [docs/05-observacoes.md](docs/05-observacoes.md).

| Automação | Resultado da última execução |
|---|---|
| Testes normais (smoke + regressão) | **40/40 aprovados** |
| Falhas esperadas (defeitos encontrados) | **19/19 falhando pelo motivo certo** (reproduzem 11 das observações) |

A execução mais recente, com as requisições e respostas de cada teste de API, está no [dashboard](https://gabriella-chafir.github.io/cpb-loja-virtual-qa/) e na aba [Actions](https://github.com/gabriella-chafir/cpb-loja-virtual-qa/actions).

## Entregas

| # | Entrega | Onde está |
|---|---|---|
| 1 | Planejamento: riscos em ordem, perguntas ao PO e premissas | [docs/01-planejamento.md](docs/01-planejamento.md) |
| 2 | Cenários de teste, técnicas e o que foi automatizado ou ficou manual | [docs/02-cenarios.md](docs/02-cenarios.md) |
| 3 | Automação com Cypress (Page Object Model) | [cypress/](cypress/) · padrões em [docs/PADROES.md](docs/PADROES.md) |
| 4 | Testes de API | pastas `api/` dentro de [cypress/e2e/](cypress/e2e/) (smoke, regression e expected-failures) |
| 5 | Observações e melhorias, com evidência | [docs/05-observacoes.md](docs/05-observacoes.md) · [docs/evidencias/](docs/evidencias/) |
| 6 | Decisões e reaproveitamento | [DECISOES.md](DECISOES.md) |
| 7 | Uso de IA | [docs/07-uso-de-ia.md](docs/07-uso-de-ia.md) |
| — | Registro da exploração (base das entregas) | [API](docs/exploracao-api.md) · [Tela](docs/exploracao-tela.md) |

Os IDs dos testes (`CT-xx`) e das observações (`OBS-xx`) são os mesmos em todos os documentos e no código.

## Como rodar do zero

**Pré-requisitos:** [Node.js](https://nodejs.org/) 22 ou superior e Git.

```bash
git clone <url-deste-repositorio>
cd cpb-loja-virtual-qa
npm install
```

Não é preciso configurar nenhuma credencial: cada teste cria uma conta fictícia na hora e a apaga no final.

### Modo visual (recomendado para conhecer os testes)

```bash
npm run cy:open
```

Escolha **E2E Testing**, depois o navegador, e clique num arquivo de teste. Para rodar tudo, use o botão **"Run N specs"**, acima da lista.

### Linha de comando

| Comando | O que faz |
|---|---|
| `npm test` | Smoke + regressão: o que precisa passar (bloqueia a pipeline) |
| `npm run test:smoke` | Só os testes rápidos e críticos |
| `npm run test:regression` | Só a regressão |
| `npm run test:expected-failures` | Testes que **falham hoje** por causa de defeitos registrados |
| `npm run dashboard` | Gera e abre o dashboard com o último resultado |
| `npm run typecheck` · `npm run lint` · `npm run format` | Qualidade do código (TypeScript, ESLint, Prettier) |

**Relatórios:**
- Cada execução pela linha de comando gera um relatório HTML em `cypress/reports/`, com as requisições e respostas da API de cada teste (a senha aparece mascarada).
- Cada teste também grava uma linha em `cypress/results/resultados.txt`, inclusive no modo visual. O dashboard usa esse arquivo quando não há relatório.

## Como ler os resultados

| Pasta | O que significa | Resultado esperado |
|---|---|---|
| `cypress/e2e/smoke/` | Críticos e rápidos ("dá para vender?") | ✅ Passar |
| `cypress/e2e/regression/` | Todo o restante automatizado | ✅ Passar |
| `cypress/e2e/expected-failures/` | Descrevem o comportamento **correto** e falham hoje por um defeito registrado | ❌ Falhar, até o fornecedor corrigir |

Quando uma falha esperada **passa**, ou o defeito foi corrigido (o teste vai para a regressão e a observação é fechada), ou o teste quebrou (investigar). A pipeline e o dashboard avisam quando isso acontece.

## Dashboard e pipeline

- **Dashboard** ([dashboard/index.html](dashboard/index.html)): visão geral, resultado por nível, observações por severidade, a prova automatizada de cada bug e a cobertura dos cenários. Tem exportação em PDF.
- **Pipeline** ([.github/workflows/cypress.yml](.github/workflows/cypress.yml)):

| Quando | O que roda |
|---|---|
| Cada pull request | `typecheck` + `lint` + smoke, que **bloqueia** o merge |
| Push na `main`, todo dia às 06:00 e sob demanda | Smoke + regressão (**bloqueiam**) e falhas esperadas (**não bloqueiam**). No final, publica o dashboard no GitHub Pages |

Os motivos de cada regra estão em [DECISOES.md](DECISOES.md).

## Organização do código

```
cypress/
  e2e/           testes, separados por nível (smoke, regression, expected-failures) e camada (api, ui)
  fixtures/      mensagens esperadas da API, cartão de teste público
  support/
    api/         cliente HTTP (evidência + nova tentativa) e um Service por recurso
    pages/       Page Objects
    asserts/     verificações reaproveitáveis
    config/      rotas e seletores (fonte única)
    factories/   dados fictícios
    flows/       caminhos de negócio reaproveitados
    hooks/       anúncios bloqueados, evidência, limpeza e resultado de cada teste
    schemas/     contratos da API (Ajv)
docs/            planejamento, cenários, observações, evidências, padrões, uso de IA
dashboard/       página de resultados
scripts/         geração dos dados do dashboard
```

A estrutura completa e as regras para contribuir estão em [docs/PADROES.md](docs/PADROES.md). Para quem usa IA no projeto, a skill [`padroes-automacao`](.claude/skills/padroes-automacao/SKILL.md) faz a IA seguir esses padrões.

## Regras de dados (ambiente público e compartilhado)

- Só dados fictícios. Toda conta começa com `QA_`, e o e-mail é único por execução (`qa_gabi_<timestamp>_<aleatório>@example.com`).
- Toda conta criada é apagada no final do teste, **mesmo quando o teste falha**.
- A exclusão exige e-mail **e senha**, e o teste só conhece a senha das contas que ele mesmo criou. Por isso nunca alcança contas de outras pessoas.
- Nenhum id de produto nem valor esperado está escrito no teste: tudo vem da API a cada execução.

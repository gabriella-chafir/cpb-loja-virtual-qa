# Padrões do projeto de automação

Este documento é a **regra da casa**. Todo código novo ou alterado precisa seguir o que está aqui.
Se uma regra precisar mudar, **mude este documento no mesmo pull request**.

Stack: **Cypress + TypeScript**, ESLint, Prettier, Ajv (contratos), Faker (dados), Mochawesome (relatório).

### Por que esta estrutura

A estrutura segue o **Page Object Model** (pedido no desafio) e boas práticas de automação:

| Princípio | Como aparece no projeto |
|---|---|
| **Page Object Model:** o teste descreve *o quê*, a Page sabe *como* | Testes chamam `cartPage.removeItem()`; nenhum seletor ou clique solto no teste |
| **Separação de responsabilidades** | Pages (ações), Asserts (verificações), Services (API), Factories (dados), Config (rotas e seletores) |
| **Fonte única** | Um seletor, rota ou mensagem é definido num lugar só; se a tela muda, ajusta-se um arquivo |
| **Reaproveitamento** | Comandos (`cy.createAccountViaApi`), flows (`startPurchase`) e helpers usados por vários testes |
| **Testes independentes e dados descartáveis** | Cada teste cria os próprios dados e apaga tudo no final, mesmo se falhar |
| **Organização por objetivo** | `smoke` / `regression` / `expected-failures` separa o que bloqueia a pipeline do que documenta defeito |
| **Qualidade automática** | TypeScript, ESLint (com regras do plugin do Cypress) e Prettier |

---

## 1. Estrutura de pastas

```
.
├── .claude/skills/padroes-automacao/SKILL.md   skill de IA que aplica este documento
├── CLAUDE.md                  instruções lidas por qualquer sessão de IA no repositório
├── README.md                  como rodar do zero + índice das entregas
├── DECISOES.md                prioridades, dados/isolamento, reaproveitamento, pipeline
├── cypress.config.ts          baseUrl, specPattern, retries, reporter, task de resultados
├── tsconfig.json · eslint.config.mjs · .prettierrc · package.json
│
├── cypress/
│   ├── cypress.d.ts           tipagem dos comandos customizados (cy.createAccountViaApi...)
│   │
│   ├── e2e/                   ── TESTES (nível → camada) ──
│   │   ├── smoke/             críticos e rápidos ("dá para vender?"); bloqueiam o PR
│   │   │   ├── api/           catalog.api.cy.ts
│   │   │   └── ui/            cart.ui.cy.ts · purchase.ui.cy.ts
│   │   ├── regression/        todo o restante automatizado
│   │   │   ├── api/           account · account-lifecycle · catalog · http-methods
│   │   │   │   └── scenarios/ login.scenarios.ts      (tabela de decisão do login)
│   │   │   └── ui/            cart · catalog · login · purchase
│   │   │       └── scenarios/ search.scenarios.ts     (partições do termo de busca)
│   │   └── expected-failures/ descrevem o correto e FALHAM HOJE por defeito registrado
│   │       ├── api/           account-privacy · account-validation · content-type · http-status · search
│   │       │   └── scenarios/ invalid-account.scenarios.ts  (partição inválida do cadastro)
│   │       └── ui/            cart · invoice · purchase
│   │
│   ├── fixtures/              dados estáticos
│   │   ├── messages.json      mensagens esperadas da API
│   │   └── payment.json       cartão de teste público (não é credencial)
│   │
│   ├── support/               ── CÓDIGO DE APOIO (nenhum teste aqui) ──
│   │   ├── e2e.ts             ponto de entrada: carrega reporter, commands e hooks
│   │   ├── api/               httpClient.ts (toda chamada passa aqui) · apiEvidence.ts
│   │   │                      accountService · productsService · cartService · invoiceService
│   │   ├── asserts/           CartAsserts.ts (verificações reaproveitáveis, 1 classe por tela)
│   │   ├── commands/          index.ts · data.commands.ts (criar) · cleanup.commands.ts (apagar)
│   │   ├── config/            environment.config.ts · routes.ts · selectors.ts (fonte única)
│   │   ├── factories/         accountFactory.ts (dados fictícios)
│   │   ├── flows/             purchaseFlow.ts (caminho de negócio usado por mais de 1 teste)
│   │   ├── hooks/             global.hooks.ts (bloqueia anúncios, evidência, limpeza, resultado)
│   │   ├── pages/             CartPage · CheckoutPage · LoginPage · ProductDetailsPage · ProductsPage
│   │   ├── schemas/           apiSchemas.ts (contratos Ajv)
│   │   ├── types/             index.ts
│   │   └── utils/             apiAsserts · cartRows (lê linhas do carrinho/checkout) · catalog (sorteio/preço) · price · schemaValidator
│   │
│   ├── reports/               ⚙️ gerado: relatório HTML (fora do Git)
│   ├── results/               ⚙️ gerado: resultados.txt, uma linha por teste (fora do Git)
│   └── screenshots/           ⚙️ gerado: prints de falha (fora do Git)
│
└── docs/
    ├── PADROES.md             este documento
    ├── 01-planejamento.md     riscos, perguntas ao PO, premissas
    ├── 02-cenarios.md         cenários CT-xx, técnicas, automatizado × manual
    ├── 05-observacoes.md      bugs e melhorias OBS-xx com evidência
    ├── 07-uso-de-ia.md        como a IA foi usada
    ├── exploracao-api.md · exploracao-tela.md   registro da exploração
    └── evidencias/            prints e arquivos citados nas observações
```

**Regras da estrutura**
- **`e2e/` só tem teste** (`*.cy.ts`) e tabelas de cenários (`scenarios/*.scenarios.ts`). Nada de lógica reaproveitável aqui.
- **`scenarios/` fica ao lado dos testes que a usam**, dentro do nível e da camada (ex.: `regression/api/scenarios/`, `expected-failures/api/scenarios/`).
- **`support/` nunca tem `it`/`describe`.**
- **Pastas ⚙️ são geradas** pela execução: não edite nem suba para o Git.

**Onde colocar cada coisa**

| Vou criar... | Vai em |
|---|---|
| Teste novo | `e2e/{smoke|regression|expected-failures}/{api|ui}/<recurso>.<api|ui>.cy.ts` |
| Tabela de dados de um teste data-driven | `e2e/<nível>/<camada>/scenarios/<recurso>.scenarios.ts` |
| Comando customizado (`cy.xxx`) | `support/commands/` (data = criar, cleanup = apagar) + tipagem em `cypress/cypress.d.ts` |
| Algo que roda antes/depois de **todo** teste | `support/hooks/global.hooks.ts` |
| Chamada a um endpoint novo | Método no `*Service.ts` do recurso (ou um Service novo em `support/api/`) |
| Rota ou URL | `support/config/routes.ts` |
| Seletor | `support/config/selectors.ts` (**nunca** direto no teste ou na Page) |
| Ação numa tela | Método na Page (`support/pages/<Tela>Page.ts`) |
| Verificação repetida em mais de um teste | Classe em `support/asserts/<Tela>Asserts.ts` |
| Dado fictício | `support/factories/` |
| Estrutura esperada de resposta | `support/schemas/` |
| Mensagem esperada da API | `fixtures/messages.json` |
| Sequência de passos usada por mais de um teste | `support/flows/` |

---

## 2. Nomes

| Item | Padrão | Exemplo |
|---|---|---|
| Arquivo de teste | `<recurso>.<api\|ui>.cy.ts` | `cart.ui.cy.ts` |
| Arquivo de cenários | `<recurso>.scenarios.ts` | `login.scenarios.ts` |
| Page Object | `<Tela>Page.ts`, classe com `export default` | `CartPage` |
| Asserts | `<Tela>Asserts.ts` | `CartAsserts` |
| Service | `<recurso>Service.ts`, classe com métodos `static` | `AccountService.create()` |
| `describe` | `<Nível> \| <Camada> \| <Assunto>` | `Regressão \| Tela \| Carrinho de visitante` |
| `it` | `<ID> <comportamento esperado em português>` | `CT-C03 adicionar o mesmo produto duas vezes deve somar na mesma linha` |
| `it` de falha esperada | `[FALHA ESPERADA - <ID>] <comportamento correto>` | `[FALHA ESPERADA - CT-C05] quantidade -1 não deve entrar no carrinho` |

**Todo teste tem um ID de cenário** (`CT-xx`) que existe em `docs/02-cenarios.md`. Cenário novo → linha nova lá, com técnica e risco.

---

## 3. Regras de dados (ambiente público e compartilhado)

1. **Só dados fictícios.** Nada de e-mail, CPF, telefone ou endereço reais.
2. **Conta sempre por `cy.createAccountViaApi()`**: nome `QA_...`, e-mail `qa_..._{timestamp}_{aleatório}@example.com`, senha gerada na hora.
3. **Tudo que o teste cria é apagado no `afterEach` global**, mesmo se o teste falhar. Se criar conta por outro caminho, chame `cy.trackAccount(credenciais)` logo em seguida.
4. **Nunca apagar ou alterar dado que o teste não criou.**
5. **Nenhum id de produto nem valor esperado escrito fixo.** Use `pickProduct()` / `pickProducts(n)` e calcule o esperado com os dados da API (`priceOf`, `categoryOf`).
6. **Sem credenciais no repositório.** Senha só gerada na execução; o relatório mascara `password`.
7. **Cada teste é independente**: cria o que precisa, não depende da ordem e não reaproveita estado de outro teste.

---

## 4. Testes de tela

- **Teste não usa `cy.get` com seletor.** Ele chama a Page (`cartPage.removeItem(id)`) e os Asserts.
- **Seletores, por ordem de preferência:** `data-qa` / `data-testid` → `id` → `name` → classe CSS → texto. Hoje o site só tem `data-qa` em login e pagamento.
- **Seletores de lista são relativos ao container** quando lidos com `$el.find(...)` (ex.: `tr[id^="product-"]` dentro do `tbody`). Seletor absoluto dentro de `.find` não encontra nada.
- **Proibido `cy.wait(<número>)`.** Espere a requisição (`cy.intercept(...).as('x')` + `cy.wait('@x')`) ou o estado do elemento (`.should(...)`).
- **Padrões de `cy.intercept` também ficam em `routes.ts`** (`RoutesConfig.intercepts`), como qualquer rota.
- **`cy.visit` sempre com `{ retryOnStatusCodeFailure: true }`** (o ambiente devolve 503 às vezes).
- **Não encadear comandos depois de `.clear()`, `.type()` ou `.click()`** (regra do ESLint `cypress/unsafe-to-chain-command`). Quebre em duas linhas.
- **Dentro de `.then()`:** se usar um comando `cy.*`, o retorno também tem que ser um comando (`return cy.wrap(valor)`).
- **Preparação pode usar atalho; o que é testado passa pela tela.** Ex.: num teste de remoção, os itens entram por `CartService.add()`; num teste de adicionar, pelo botão da tela.
- Anúncios são bloqueados no hook global. Não trate pop-up de anúncio no teste.

---

## 5. Testes de API

- **Toda chamada passa pelo `httpClient`** (via Service). Ele converte o corpo para JSON, tenta de novo se o site estiver sobrecarregado e grava a evidência.
- **Confira o resultado de negócio com `expectApiResult(resposta, responseCode, mensagem?)`.** Essa API devolve o código real no corpo. Quando recebe a mensagem, ele também valida o contrato `{ responseCode, message }`, então não repita `validateSchema(apiMessageSchema, ...)` no teste.
- **A coerência do status HTTP com o corpo** (`expectHttpStatusMatchesBody`) só é usada em falha esperada, enquanto o defeito existir.
- **Valide a estrutura com `validateSchema(schema, corpo)`.** Schemas com `additionalProperties: false`.
- **Mensagens esperadas vêm de `fixtures/messages.json`**, nunca escritas no teste.
- **Cenários negativos com várias entradas → data-driven** (tabela em `scenarios/` ou array + `forEach`).

---

## 6. Smoke, regressão e falha esperada

| Pasta | Critério para entrar | Na pipeline |
|---|---|---|
| `smoke/` | Caminho crítico do negócio, rápido, estável | Bloqueia o pull request |
| `regression/` | Todo o resto automatizado | Bloqueia a liberação de versão |
| `expected-failures/` | Comportamento correto que **falha hoje** por defeito registrado em `docs/05-observacoes.md` | Não bloqueia. Se **passar**, alguém corrigiu (mover para `regression/`) ou o teste quebrou (investigar) |

Regras de falha esperada:
- `describe(..., { retries: 0 }, ...)`: falha esperada não tem nova tentativa;
- nome com `[FALHA ESPERADA - <ID>]`;
- comentário curto no ponto que falha, dizendo o que vem hoje (ex.: `// hoje vem HTTP 200`);
- a observação correspondente (`OBS-xx`) cita o teste como evidência.

---

## 7. Data-driven

Quando o mesmo comportamento é testado com várias entradas:
- crie `scenarios/<recurso>.scenarios.ts` com um array tipado;
- os valores dependentes de dados vêm como **função** que recebe o dado criado (ex.: `credentials: (account) => ({ ... })`), para nada ficar fixo;
- no teste: `CENARIOS.forEach(({ ... }) => it(...))`, um `it` por linha da tabela.

---

## 8. Evidência e relatório

- Requisições e respostas de API vão automaticamente para o relatório (hook global, senha mascarada).
- Falhas na tela geram print automático (Cypress).
- Cada teste grava uma linha em `cypress/results/resultados.txt` (útil no modo visual, que não gera relatório).
- Observação nova em `docs/05-observacoes.md` **sempre com evidência**: print em `docs/evidencias/`, requisição ou teste.

---

## 9. Qualidade antes de subir

```
npm run typecheck
npm run lint
npm run format
```

Os três precisam passar sem erro. Depois, rode os testes afetados (`npm run cy:open`) e confira:
- testes normais passando;
- falhas esperadas **falhando pelo motivo certo** (leia a mensagem, não só o ✖).

---

## 10. Checklist de revisão (copie no pull request)

- [ ] Teste no nível e na camada certos (`smoke` / `regression` / `expected-failures` → `api` / `ui`)
- [ ] Nome do arquivo, `describe` e `it` no padrão, com ID `CT-xx`
- [ ] Cenário registrado em `docs/02-cenarios.md`
- [ ] Nenhum seletor fora de `selectors.ts`; teste usa Page e Asserts
- [ ] Nenhum id ou valor esperado fixo; dados vêm da API ou da factory
- [ ] Conta criada por `createAccountViaApi` ou registrada com `trackAccount`
- [ ] Nenhum `cy.wait(número)`; `cy.visit` com `retryOnStatusCodeFailure`
- [ ] API: Service + `expectApiResult` + schema + mensagens do fixture
- [ ] Falha esperada: `[FALHA ESPERADA - ID]`, `retries: 0` e `OBS-xx` registrada
- [ ] Sem dado real, senha ou token no código e nos prints
- [ ] `typecheck`, `lint` e `format` sem erro

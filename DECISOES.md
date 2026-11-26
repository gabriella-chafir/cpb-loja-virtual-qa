# Decisões e reaproveitamento

## 1. O que priorizei e por quê

Critério: **impacto no negócio × chance de acontecer**, com peso extra para o que já tinha evidência. O detalhe está em [docs/01-planejamento.md](docs/01-planejamento.md).

1. **API de conta e dado pessoal:** risco legal (LGPD). Qualquer pessoa lê os dados de qualquer conta só com o e-mail (OBS-01). O dano é irreversível e atinge todos os clientes, inclusive quem nunca comprou.
2. **Compra de ponta a ponta:** é onde o dinheiro entra. Também crítico: a fatura é gerada com o valor que estiver no endereço (OBS-02). Fica em 2º porque uma fatura errada pode ser cancelada e reemitida.
3. **Carrinho de visitante:** alimenta a compra. Aceita quantidade negativa e trava com produto inexistente.
4. **Catálogo e busca:** tela e API batem. Ficou com cobertura de regressão, para garantir que continuem batendo.

Dentro da automação priorizei:
- o **caminho feliz da compra** e do carrinho no **smoke**, porque são os testes que dizem "dá para vender";
- **contrato e regras da API** na regressão, porque são rápidos, estáveis e cobrem muitas regras por teste;
- **um teste de falha esperada por defeito importante**, para cada bug virar critério de aceite executável.

## 2. O que ficou de fora e por quê

| Fora do escopo | Motivo |
|---|---|
| Outras áreas do site (contato, avaliações, inscrição, categorias) | O desafio limitou a avaliação a 4 frentes |
| Desempenho e carga | Ambiente público e compartilhado: teste de carga atrapalharia outras pessoas e mediria a instabilidade do servidor, não o módulo |
| Segurança aprofundada (injeção, força bruta etc.) | Sistema de terceiros. Registrei só o que apareceu no uso normal (OBS-02, 02, 05) |
| Acessibilidade, vários navegadores, celular | Fora das 4 frentes; seria a próxima etapa (ex.: axe-core no Cypress) |
| 9 cenários manuais (ver [cenários](docs/02-cenarios.md)) | Ou dependem de resposta do PO para saber o que é "certo" (limite de quantidade, número do pedido, busca por marca), ou já foram executados e registrados com evidência e automatizar não compensaria |
| Cadastro pela tela automatizado | O desafio pede a conta criada pela API. Cadastro pela tela entrou como cenário manual (OBS-08) |

## 3. Dados e isolamento num ambiente compartilhado

| Regra | Como foi implementada |
|---|---|
| Só dados fictícios | Fábrica `accountFactory.ts` gera nome `QA_...`, endereço e telefone inventados; cartão de teste público (`4111...`) |
| E-mail único por execução | `qa_gabi_{timestamp}_{aleatório}@example.com`: duas execuções ao mesmo tempo não colidem |
| Apagar o que criei, **mesmo se o teste falhar** | Cada conta criada entra numa lista; o `afterEach` global (`global.hooks.ts`) apaga todas, e o `afterEach` roda mesmo após uma falha. A limpeza não faz asserção, para não esconder o resultado do teste |
| Nunca mexer em conta de outra pessoa | Apagar exige e-mail **e senha**, e o teste só conhece a senha das contas que ele mesmo criou |
| Sem credenciais no repositório | Senhas geradas na hora; mascaradas (`***`) nas evidências do relatório |
| Testes independentes | Cada teste cria os próprios dados; o Cypress limpa cookies e sessão entre testes, então o carrinho começa vazio |
| Nenhum id ou valor esperado fixo | Produtos sorteados da API a cada execução (e registrados no log para reproduzir); valores esperados calculados com os preços da API |
| Sem espera fixa | Espera pela requisição (`cy.intercept` + `cy.wait('@alias')`) ou pelo elemento; anúncios bloqueados para não cobrirem botões |
| Ambiente instável (503, "heavy load") | O cliente HTTP e o `cy.visit` tentam de novo só nesses casos; 1 nova tentativa por teste no modo headless. O relatório mostra quando houve nova tentativa |

**Lição aprendida:** nos testes manuais, o autocompletar do navegador colocou um nome real em 2 cadastros. As contas foram apagadas e a remoção foi confirmada pela API. Para teste manual em ambiente compartilhado, a recomendação é usar um perfil de navegador sem autocompletar.

## 4. Como organizar para outras telas e várias equipes

A estrutura já separa **o que muda por tela** do que é **reaproveitável**:

```
support/
  config/      URLs, rotas e seletores (um lugar só)
  api/         cliente HTTP + um "service" por recurso, evidência e nova tentativa
  pages/       Page Objects (o que a tela faz)
  asserts/     verificações reaproveitáveis
  factories/   geração de dados fictícios
  flows/       caminhos de negócio comuns (ex.: startPurchase)
  schemas/     contratos da API (Ajv)
e2e/
  smoke/ | regression/ | expected-failures/    (por tipo)
    api/ | ui/                                (por camada)
```

**Para várias equipes:**
1. **Pacote comum** (ex.: `@cpb/qa-core`, num repositório interno): cliente HTTP com evidência e nova tentativa, limpeza de dados, fábricas, validador de contrato e hooks globais. Cada equipe instala o pacote e só escreve Pages, Services e testes do seu domínio.
2. **Uma pasta por domínio** (loja, inscrições, atletas...), com os mesmos níveis smoke/regressão/falha esperada, para a pipeline tratar todas as equipes igual.
3. **Contratos versionados:** os schemas da API ficam junto do serviço e são usados tanto pelos testes de quem fornece quanto de quem consome.
4. **Convenções:** IDs de cenário (`CT-xx`) no nome do teste, ligando teste → cenário → risco; seletores `data-qa` combinados com o time de desenvolvimento (hoje só login e pagamento têm).
5. **Ambiente por variável** (`baseUrl`, URL da API) para rodar a mesma suíte em homologação e produção.

## 5. Como entram numa pipeline

| Quando | O que roda | Bloqueia? |
|---|---|---|
| Cada pull request | `typecheck` + `lint` + **smoke** | **Sim**: não faz merge com smoke vermelho |
| Merge na branch principal e toda noite | **Regressão** completa | **Sim** para liberar versão; a falha abre uma tarefa para o time |
| Junto com a regressão, em job separado | **Falhas esperadas** | **Não**. Mas se uma delas **passar**, o job avisa: ou o fornecedor corrigiu (fechar o defeito e mover o teste para a regressão), ou o teste quebrou |
| Nova entrega do fornecedor | Tudo, como critério de aceite | O aceite depende de smoke e regressão verdes e das falhas esperadas críticas e altas virarem verdes |

Sempre publicar o relatório com prints e requisições, mesmo quando a execução falha.

**Teste instável (flaky):**
1. **Diferenciar instabilidade de defeito:** a nova tentativa automática é só 1, e só no CI. O relatório mostra "passou na 2ª tentativa", e isso é acompanhado, não ignorado.
2. **Quarentena com prazo:** um teste que falha de forma intermitente sai da suíte que bloqueia e vai para uma pasta/tag de quarentena, **com tarefa aberta, responsável e prazo**. Ele não pode ficar lá para sempre.
3. **Atacar a causa:** espera por requisição em vez de tempo fixo, dados próprios por teste, seletores estáveis (`data-qa`) e ambiente dedicado (neste desafio, a instabilidade veio do servidor público: OBS-13).
4. **Medir:** taxa de testes instáveis por semana. Se subir, é sinal de problema no teste ou no ambiente.

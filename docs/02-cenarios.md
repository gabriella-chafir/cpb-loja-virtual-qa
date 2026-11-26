# 2. Cenários de teste

**Formato:** tabela por frente, na ordem de prioridade definida no [planejamento](01-planejamento.md).

**Legenda da coluna "Execução":**

| Valor | Significado |
|---|---|
| **Smoke** | Automatizado, roda a cada mudança (rápido e crítico) |
| **Regressão** | Automatizado, roda na suíte completa |
| **Falha esperada** | Automatizado; descreve o comportamento correto e **falha hoje** por causa de um defeito registrado |
| **Manual** | Executado manualmente na exploração; motivo na coluna "Obs." |

A coluna "Risco" liga cada cenário a um risco do planejamento (R4.1, R3.1...).

---

## Frente 3: API de conta e dado pessoal

**Técnicas:**
- **Transição de estado:** o ciclo de vida da conta (inexistente → criada → atualizada → apagada).
- **Tabela de decisão:** login.
- **Partição de equivalência:** métodos HTTP aceitos × não aceitos; parâmetros presentes × ausentes.

**Tabela de decisão: login (`POST /verifyLogin`)**

| Condição | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| E-mail enviado? | Sim | Sim | Sim | Não | Sim |
| Senha enviada? | Sim | Sim | Sim | Sim | Não |
| E-mail existe? | Sim | Sim | Não | — | — |
| Senha correta? | Sim | Não | — | — | — |
| **Esperado (corpo)** | 200 "User exists!" | 404 "User not found!" | 404 "User not found!" | 400 parâmetro ausente | 400 parâmetro ausente |

| ID | Cenário | Esperado | Risco | Execução |
|---|---|---|---|---|
| CT-A01 | Ciclo encadeado: criar → consultar → entrar → atualizar → consultar → apagar → consultar | Cada passo com o `responseCode` e a mensagem certos; dados consultados = dados enviados; estrutura validada por schema; a consulta **nunca** devolve a senha; depois de apagar, o login também falha e apagar de novo responde 404 | R3.5 | **Regressão** |
| CT-A02 | Criar conta com e-mail já usado | 400 "Email already exists!" | — | Regressão |
| CT-A03 | Login: regras R1 a R5 da tabela acima | Conforme a tabela | — | Regressão (**data-driven**) |
| CT-A04 | Apagar conta com senha errada | 404 e a conta **continua existindo** | — | Regressão |
| CT-A05 | Parâmetro obrigatório ausente em createAccount, getUserDetailByEmail e deleteAccount | 400 com a mensagem do parâmetro | — | Regressão (data-driven) |
| CT-A06 | Atualizar ou consultar conta inexistente | 404 | — | Regressão |
| CT-A07 | Métodos não aceitos: `POST productsList`, `PUT brandsList`, `DELETE verifyLogin` | `responseCode` 405 "This request method is not supported." | R3.2 | Regressão (data-driven) |
| CT-A08 | Status HTTP igual ao `responseCode` do corpo | HTTP 405 quando o corpo diz 405 | R3.2 | **Falha esperada** |
| CT-A09 | Consultar dado pessoal de outra conta só com o e-mail, sem credencial | Acesso negado | R3.1 | **Falha esperada** |
| CT-A10 | Página de erro não expõe detalhes do servidor | Sem "DEBUG = True", traceback ou versões | R3.3 | **Falha esperada** (provocado pelo CT-C09) |
| CT-A11 | Telefone enviado no cadastro e ausente na consulta | A definir | — | Manual (depende da P9) |
| CT-A12 | Cadastro com dados inválidos (partição inválida): e-mail sem `@`, dia 32, mês 13, ano futuro, telefone com letras | `responseCode` 400, conta não criada | R3.6 | **Falha esperada** (data-driven; hoje cria a conta com 201) |
| CT-A13 | Cabeçalho `Content-Type` das respostas JSON | `application/json` | R3.2 | **Falha esperada** (hoje vem `text/html`) |

## Frente 4: Compra de ponta a ponta

**Técnicas:**
- **Teste de fluxo / transição de estado:** visitante → logado → carrinho → checkout → pedido → conta apagada.
- **Tabela de decisão** para o acesso ao checkout.

**Tabela de decisão: acesso ao checkout**

| Condição | Regra 1 | Regra 2 | Regra 3 | Regra 4 |
|---|---|---|---|---|
| Está logado? | Sim | Sim | Não | Não |
| Carrinho tem itens? | Sim | Não | Sim | Não |
| **Esperado** | Mostra o checkout com o total | Avisa "carrinho vazio" | Pede login | Pede login |
| **Hoje** | OK | ❌ abre o checkout com "Place Order" (CT-E11) | OK: modal de login (CT-E09) | ❌ abre o checkout com Rs. 0 (CT-E03) |

| ID | Cenário | Esperado | Risco | Execução |
|---|---|---|---|---|
| CT-E01 | Criar conta pela API, entrar pela tela, comprar 2 produtos escolhidos pela API, pagar e confirmar | Cada item do checkout com nome, preço, quantidade e total iguais aos da API; total do checkout = soma (preço × qtd); endereços de entrega e de cobrança = o cadastrado; "Order placed!"; **carrinho vazio depois da compra**; conta apagada no final | R4.1 | **Smoke** |
| CT-E02 | Baixar a fatura após a compra do CT-E01 | Total da fatura = total do checkout | R4.1 | Regressão (no fluxo normal a fatura sai correta) |
| CT-E03 | Abrir `/checkout` sem login e com carrinho vazio (regra 4) | Redireciona para login ou avisa carrinho vazio | R4.3 | **Falha esperada** |
| CT-E04 | Login pela tela com senha errada | Mensagem de erro; continua deslogado | — | Regressão |
| CT-E05 | Pedido confirmado mostra número do pedido | Número único do pedido na tela | R4.2 | Manual (depende da resposta da P2) |
| CT-E06 | Cadastro pela tela com e-mail já existente (envio final) | Mensagem "e-mail já cadastrado" | R3.4 | Manual (registrado; erro 500) |
| CT-E07 | Itens do carrinho de visitante continuam após o login | Carrinho preservado | — | Manual (depende da P8) |
| CT-E08 | Abrir `/download_invoice/{valor inventado}` sem login e sem compra | Fatura não é emitida | R4.1 | **Falha esperada** (hoje gera a fatura com o valor do endereço) |
| CT-E09 | Visitante com itens no carrinho clica em "Proceed To Checkout" (regra 3) | Janela pedindo login/cadastro, sem ir para o checkout | R4.3 | Regressão |
| CT-E10 | Logado, adicionar um produto com quantidade 2 e outro com quantidade -1 e abrir o checkout | O item negativo não aparece no pedido e o total é só o do item válido (preço × 2) | R4.4 | **Falha esperada** (hoje o item negativo entra no pedido) |
| CT-E11 | Logado e com carrinho vazio, abrir `/checkout` (regra 2) | Avisa que o carrinho está vazio, sem permitir fechar pedido | R4.3 | **Falha esperada** (hoje o botão "Place Order" aparece) |

## Frente 1: Carrinho de visitante

**Técnicas:**
- **Valor limite** e **partição de equivalência** na quantidade.
- **Transição de estado** do carrinho (vazio → com itens → item removido → vazio).

**Partições da quantidade (premissa A1: inteiro, mínimo 1)**

| Partição | Valores testados | Esperado |
|---|---|---|
| Válida | 1 (limite), 2, 10 | Aceita; total = preço × qtd |
| Inválida: limite inferior | 0 | Recusa |
| Inválida: negativa | -1 | Recusa |
| Inválida: não inteira | 1.5, "abc" | Recusa com mensagem, sem erro 500 |
| Sem regra definida | 99999 | Depende da P5 (limite ou estoque) |

| ID | Cenário | Esperado | Risco | Execução |
|---|---|---|---|---|
| CT-C01 | Adicionar 1 produto (escolhido pela API) com quantidade 1 | Linha com nome, preço e total iguais aos da API | R1.1 | **Smoke** |
| CT-C02 | Adicionar com quantidades válidas: 1, 2, 10 | Total da linha = preço × qtd | R1.1 | Regressão (**data-driven**) |
| CT-C03 | Adicionar o mesmo produto 2 vezes (3 + 2) | Uma linha só, quantidade 5 | — | Regressão |
| CT-C04 | Quantidade 0 | Recusa | R1.1 | **Falha esperada** |
| CT-C05 | Quantidade -1 | Recusa (hoje o total fica negativo) | R1.1 | **Falha esperada** |
| CT-C06 | Quantidade 1.5 e "abc" | Mensagem de validação, sem 500 | R1.5 | **Falha esperada** (data-driven; hoje erro 500) |
| CT-C07 | Remover 1 de 2 itens | Só o item removido sai | — | Regressão |
| CT-C08 | Remover o último item | Mensagem de carrinho vazio | — | Regressão |
| CT-C09 | Adicionar produto inexistente e abrir o carrinho | Carrinho abre normalmente (ignora o item ou avisa) | R1.2 | **Falha esperada** |
| CT-C10 | Recarregar a página com itens no carrinho | Itens continuam | — | Regressão |
| CT-C11 | Quantidade 99999 | Depende da P5 | R1.3 | Manual |
| CT-C12 | Total geral do carrinho | Soma das linhas visível no carrinho | R1.4 | Manual (regra que falta) |
| CT-C13 | Adicionar um produto (sorteado da API) pelo botão "Add to cart" da **lista de produtos** | Linha no carrinho com nome, preço e total iguais aos da API | R1.1 | Regressão |

## Frente 2: Catálogo e busca

**Técnicas:**
- **Oráculo de comparação:** a API é a referência para a tela (mesmo produto, preço, marca, categoria).
- **Partição de equivalência** nos termos de busca: nome completo, parte do nome, maiúsculas, com espaços, sem resultado, sem parâmetro.

| ID | Cenário | Esperado | Risco | Execução |
|---|---|---|---|---|
| CT-P01 | Lista de produtos da API respeita o contrato | Schema válido, lista não vazia | R2.1 | **Smoke** |
| CT-P02 | Busca pela API encontra um produto que existe | O produto está no resultado; estrutura da resposta validada por schema | R2.1 | **Smoke** |
| CT-P03 | Lista da tela = lista da API | Mesmos ids, nomes e preços | R2.1 | Regressão |
| CT-P04 | Detalhe de um produto (sorteado da API) = API | Nome, preço, marca e categoria iguais | R2.1 | Regressão |
| CT-P05 | Busca na tela = busca na API para vários termos (nome completo, parte, maiúsculas, inexistente) | Mesmos produtos nos dois | R2.1 | Regressão (**data-driven**) |
| CT-P06 | Busca com espaços no começo e no fim | Mesmo resultado que sem espaços | R2.2 | **Falha esperada** |
| CT-P07 | Busca sem o parâmetro `search_product` | 400 com mensagem | — | Regressão |
| CT-P08 | Lista de marcas: estrutura e coerência com os produtos | Toda marca da lista existe nos produtos | R2.4 | Regressão |
| CT-P09 | Contagem por marca na lateral = produtos por marca na API | Iguais, para todas as marcas | R2.1 | Regressão |
| CT-P10 | Busca por marca ou categoria | Depende da P7 | R2.3 | Manual |
| CT-P11 | Página de uma marca (sorteada da API), aberta pela lateral | Mostra exatamente os produtos dessa marca na API | R2.1 | Regressão |

---

## Resumo

| Frente | Técnicas | Smoke | Regressão | Falha esperada | Manual |
|---|---|---|---|---|---|
| 3. Conta | Transição de estado, tabela de decisão, partição | 0 | 7 | 5 | 1 |
| 4. Compra | Fluxo / transição de estado, tabela de decisão | 1 | 3 | 4 | 3 |
| 1. Carrinho | Valor limite, partição, transição de estado | 1 | 6 | 4 | 2 |
| 2. Catálogo | Oráculo de comparação, partição | 2 | 7 | 1 | 1 |
| **Total** | | **4** | **23** | **14** | **7** |

**Por que alguns ficaram manuais:** ou dependem de uma resposta do PO para eu saber o que é "correto" (P2, P5, P7, P8, P9), ou já foram executados e registrados na exploração, com evidência, e automatizar não traria ganho proporcional ao custo.

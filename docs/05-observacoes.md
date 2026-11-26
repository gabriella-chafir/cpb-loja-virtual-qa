# 5. Observações e melhorias

Resultado da avaliação do módulo de loja virtual (26/11/2026), para decidir o aceite e o que volta ao fornecedor.

## Resumo para decisão

**Recomendação: não aceitar a entrega como está.** Antes do aceite, o fornecedor precisa corrigir os itens **Críticos** e **Altos**. Os demais podem entrar num plano de correção acordado.

| Severidade | Qtd | Observações |
|---|---|---|
| 🔴 Crítica | 3 | OBS-01 dado pessoal exposto · OBS-02 fatura falsificável · OBS-03 quantidade negativa reduz o valor da compra |
| 🟠 Alta | 4 | OBS-04 produto inexistente trava o carrinho · OBS-05 servidor em modo depuração · OBS-06 checkout com carrinho vazio · OBS-07 status HTTP sempre 200 |
| 🟡 Média | 8 | OBS-08 a OBS-14 · OBS-22 |
| 🟢 Baixa | 7 | OBS-15 a OBS-21 |

**O que está bom:** catálogo e busca coerentes entre tela e API (34 produtos, 13 termos de busca); ciclo de vida da conta pela API; soma e remoção de itens no carrinho; fluxo de compra completo funciona.

**Escala de severidade**

| Severidade | Critério |
|---|---|
| Crítica | Perda financeira, risco legal ou dado pessoal exposto |
| Alta | Cliente bloqueado, valor errado ou falha de segurança explorável |
| Média | Atrapalha o uso ou a operação, mas tem contorno |
| Baixa | Incômodo, consistência ou manutenção |

**Tipos:** bug · regra que falta · melhoria · risco.

**Evidência:** print (em [evidencias/](evidencias/)), requisição (comando + resposta) e/ou teste automatizado que reproduz o problema. Os testes de falha esperada ficam em `cypress/e2e/expected-failures`.

---

## 🔴 Críticas

### OBS-01: API devolve dados pessoais de qualquer conta só com o e-mail

| Campo | Conteúdo |
|---|---|
| Tipo | Bug (segurança / LGPD) |
| Severidade | Crítica |
| Passos | `GET /api/getUserDetailByEmail?email={e-mail de outra pessoa}`, sem senha nem token |
| Esperado | Acesso negado sem autenticação do dono da conta |
| Obtido | `responseCode: 200` com nome, data de nascimento, empresa e endereço completo |
| Impacto | Exposição de dado pessoal de todos os clientes; violação dos princípios de segurança e necessidade da LGPD; risco de multa e de imagem |
| Sugestão | Exigir autenticação (token) e devolver só os dados do próprio usuário; avaliar se o endpoint precisa ser público |
| Evidência | [api-dados-pessoais-sem-autenticacao.png](evidencias/api-dados-pessoais-sem-autenticacao.png) (navegador anônimo, conta fictícia) · teste `[FALHA ESPERADA - CT-A09]` (cria conta fictícia e consulta sem credencial) · requisição abaixo (conta fictícia já apagada) |

```
GET /api/getUserDetailByEmail?email=qa_gabi_1795695176@example.com
{"responseCode": 200, "user": {"id": 3301036, "name": "QA_Gabi_1795695176", "birth_day": "10",
 "birth_month": "5", "birth_year": "1995", "company": "QA Ltda", "address1": "Rua Ficticia 123",
 "country": "Canada", "state": "Ficticio", "city": "Ficticia", "zipcode": "00000", ...}}
```

---

### OBS-02: Fatura é gerada com o valor que estiver no endereço, sem pedido e sem login

| Campo | Conteúdo |
|---|---|
| Tipo | Bug (segurança / financeiro) |
| Severidade | Crítica |
| Passos | 1. Sem login e sem compra, abrir `https://automationexercise.com/download_invoice/1` |
| Esperado | Fatura não emitida. A fatura deve vir do pedido gravado, e só para o dono do pedido |
| Obtido | Baixa uma fatura: "Hi , Your total purchase amount is 1. Thank you". Numa compra real de Rs. 900 a fatura saiu com **total 0** (a URL de confirmação era `/payment_done/0`) |
| Impacto | Qualquer pessoa gera comprovante com qualquer valor; cliente pode receber fatura errada; risco fiscal e de fraude |
| Sugestão | Gerar a fatura a partir do id do pedido gravado (`/download_invoice/{idPedido}`), validar que o pedido é do usuário logado e nunca receber o valor pela URL |
| Evidência | [fatura-gerada-pela-url-valor-1.txt](evidencias/fatura-gerada-pela-url-valor-1.txt) · teste `[FALHA ESPERADA - CT-E08]` |

### OBS-03: Quantidade negativa no carrinho reduz o valor da compra

| Campo | Conteúdo |
|---|---|
| Tipo | Bug |
| Severidade | Crítica |
| Passos | 1. Abrir um produto · 2. Digitar quantidade `-2` (ou `0`) · 3. "Add to cart" · 4. Abrir o carrinho · 5. Logado, com um produto válido no carrinho, adicionar outro com quantidade `-1` e abrir o checkout |
| Esperado | Quantidade recusada com mensagem (o próprio campo declara `min=1`) |
| Obtido | Carrinho: linha com quantidade -2 e total **Rs. -800**; com 0, linha "fantasma" de Rs. 0. **Checkout: o item negativo entra no pedido e desconta do total**: produto de Rs. 1000 × 2 mais um de Rs. 1050 × -1 resultou em **Total Amount Rs. 950** (deveria ser Rs. 2000) |
| Impacto | **Perda financeira direta**: qualquer cliente paga menos que o preço digitando uma quantidade negativa; pedidos e estoque inconsistentes |
| Sugestão | Validar no servidor (`/add_to_cart`) que a quantidade é um inteiro ≥ 1, além da validação na tela |
| Evidência | [carrinho-quantidade-negativa.jpg](evidencias/carrinho-quantidade-negativa.jpg) · [reprodução manual](evidencias/carrinho-quantidade-negativa-reproducao-manual.png) · testes `[FALHA ESPERADA - CT-C04]` e `[FALHA ESPERADA - CT-C05]` (carrinho) e `[FALHA ESPERADA - CT-E10]` (total do checkout reduzido) |

## 🟠 Altas

### OBS-04: Produto inexistente no carrinho derruba a página do carrinho

| Campo | Conteúdo |
|---|---|
| Tipo | Bug |
| Severidade | Alta |
| Passos | 1. Abrir `/add_to_cart/{id inexistente}?quantity=1` · 2. Abrir `/view_cart` |
| Esperado | Item recusado; carrinho abre normalmente |
| Obtido | `/add_to_cart` responde "Added To Cart"; `/view_cart` passa a dar **erro 500** até o item ser removido ou os dados do site serem limpos |
| Impacto | Cliente perde o carrinho (um link adulterado ou um produto removido do catálogo basta) |
| Sugestão | Validar se o produto existe ao adicionar; no carrinho, ignorar ou remover itens que não existem mais |
| Evidência | [carrinho-produto-inexistente-erro-500.jpg](evidencias/carrinho-produto-inexistente-erro-500.jpg) · teste `[FALHA ESPERADA - CT-C09]` |

### OBS-05: Servidor em modo depuração expõe detalhes internos

| Campo | Conteúdo |
|---|---|
| Tipo | Risco (segurança) |
| Severidade | Alta |
| Passos | Provocar qualquer erro 500 (ex.: OBS-04 ou OBS-08) |
| Esperado | Página de erro genérica |
| Obtido | Página com `DEBUG = True`, versão do Django (3.2.8) e do Python (3.7.17), caminhos de pastas do servidor e trechos do código |
| Impacto | Entrega ao atacante o mapa do sistema; Python 3.7 e Django 3.2 já não recebem correções de segurança |
| Sugestão | `DEBUG = False` em produção, página de erro própria, log interno do erro; planejar atualização de versões |
| Evidência | [carrinho-produto-inexistente-erro-500.jpg](evidencias/carrinho-produto-inexistente-erro-500.jpg) · [cadastro-email-duplicado-erro-500.png](evidencias/cadastro-email-duplicado-erro-500.png) · teste `[FALHA ESPERADA - CT-A10]` |

### OBS-06: Checkout permite fechar pedido com carrinho vazio (com ou sem login)

| Campo | Conteúdo |
|---|---|
| Tipo | Bug |
| Severidade | Alta |
| Passos | 1. Sem login e com carrinho vazio, abrir `/checkout` · 2. Logado e com carrinho vazio, abrir `/checkout` |
| Esperado | Redirecionar para o login ou avisar que o carrinho está vazio |
| Obtido | Nos dois casos a página de checkout abre com o botão "Place Order" ativo; sem login, com total Rs. 0 e endereço em branco |
| Impacto | Possibilidade de pedido vazio ou anônimo; fluxo inconsistente com o modal de login do carrinho |
| Sugestão | Proteger `/checkout` e `/payment` no servidor: exigir login e carrinho com itens |
| Evidência | [checkout-sem-login-carrinho-vazio.jpg](evidencias/checkout-sem-login-carrinho-vazio.jpg) · [reprodução manual](evidencias/checkout-sem-login-reproducao-manual.png) · testes `[FALHA ESPERADA - CT-E03]` (sem login) e `[FALHA ESPERADA - CT-E11]` (logado) |

### OBS-07: API responde HTTP 200 mesmo em erro

| Campo | Conteúdo |
|---|---|
| Tipo | Bug |
| Severidade | Alta |
| Passos | `POST /api/productsList` (método não suportado) |
| Esperado | HTTP 405, coerente com o corpo |
| Obtido | HTTP **200** com corpo `{"responseCode": 405, "message": "This request method is not supported."}`. O mesmo padrão em 400 e 404 |
| Impacto | Monitoramento, gateways e integrações tratam erro como sucesso; falhas passam despercebidas |
| Sugestão | Devolver o status HTTP igual ao `responseCode`; corrigir também o `Content-Type` (ver OBS-21) |
| Evidência | Teste `[FALHA ESPERADA - CT-A08]` · requisição abaixo |

```
POST /api/productsList
HTTP/1.1 200 OK
{"responseCode": 405, "message": "This request method is not supported."}
```

---

## 🟡 Médias

### OBS-08: Cadastro com e-mail já existente dá erro 500 no envio final

| Campo | Conteúdo |
|---|---|
| Tipo | Bug |
| Severidade | Média |
| Passos | Concluir o formulário de cadastro com um e-mail que já existe (ex.: envio repetido) |
| Esperado | Mensagem "e-mail já cadastrado" |
| Obtido | Erro 500 `IntegrityError: UNIQUE constraint failed: website_useraccount.email`, com página de depuração |
| Impacto | Cliente vê erro técnico e não sabe o que fazer; agrava a OBS-05 |
| Sugestão | Validar o e-mail também no envio final e tratar a exceção com mensagem amigável; bloquear envio duplo do formulário |
| Evidência | [cadastro-email-duplicado-erro-500.png](evidencias/cadastro-email-duplicado-erro-500.png) |

### OBS-09: Pedido confirmado sem número de pedido

| Campo | Conteúdo |
|---|---|
| Tipo | Regra que falta |
| Severidade | Média |
| Passos | Concluir uma compra |
| Esperado | Número único do pedido e resumo (itens, total) na confirmação |
| Obtido | Apenas "Order Placed!"; a URL é `/payment_done/{valor}` |
| Impacto | Sem rastreio nem atendimento; cliente não consegue reclamar de um pedido específico |
| Sugestão | Exibir o número do pedido e enviar a confirmação por e-mail |
| Evidência | [pedido-confirmado-sem-numero.png](evidencias/pedido-confirmado-sem-numero.png) |

### OBS-10: Carrinho não mostra o total geral

| Campo | Conteúdo |
|---|---|
| Tipo | Regra que falta |
| Severidade | Média |
| Passos | Adicionar 2 produtos e abrir o carrinho |
| Esperado | Soma dos itens visível antes do checkout |
| Obtido | Só o total por linha (500 e 400); o total de Rs. 900 aparece apenas no checkout |
| Impacto | Cliente não sabe quanto vai pagar; tende a aumentar o abandono |
| Sugestão | Exibir subtotal/total no carrinho |
| Evidência | [carrinho-sem-total-geral.png](evidencias/carrinho-sem-total-geral.png) |

### OBS-11: Anúncio cobre o botão "Place Order"

| Campo | Conteúdo |
|---|---|
| Tipo | Risco (conversão) |
| Severidade | Média |
| Passos | Abrir o checkout em tela de notebook (1320 px) |
| Esperado | Botão de concluir a compra sempre visível |
| Obtido | Banner de anúncio fixo cobre o campo de comentário e o botão |
| Impacto | Abandono de compra; também derruba testes automatizados (os anúncios foram bloqueados na automação) |
| Sugestão | Não exibir anúncios no funil de compra (carrinho, checkout, pagamento) |
| Evidência | [checkout-anuncio-cobre-place-order.png](evidencias/checkout-anuncio-cobre-place-order.png) |

### OBS-12: Sem limite de quantidade nem controle de estoque

| Campo | Conteúdo |
|---|---|
| Tipo | Regra que falta |
| Severidade | Média |
| Passos | Adicionar um produto com quantidade 99999 |
| Esperado | A definir com o PO (pergunta P5): limite por item e/ou estoque |
| Obtido | Aceito: total Rs. 39.999.600 |
| Impacto | Pedidos impossíveis de atender; risco de abuso |
| Sugestão | Definir um limite por item e validar contra o estoque |
| Evidência | Requisição: `GET /add_to_cart/6?quantity=99999` → carrinho com `qtd=99999 total=Rs. 39999600` (exploração, [tela](exploracao-tela.md) item 5) |

### OBS-13: Ambiente instável ("heavy load" e 503)

| Campo | Conteúdo |
|---|---|
| Tipo | Risco |
| Severidade | Média |
| Passos | Uso normal; várias ocorrências durante a exploração e as execuções automatizadas |
| Esperado | Ambiente de aceite estável |
| Obtido | Página "This website is under heavy load (queue full)" na tela e na API; erros 503 ao abrir páginas e baixar a fatura |
| Impacto | Testes instáveis e retrabalho de análise; se o comportamento se repetir em produção, há perda de vendas |
| Sugestão | Ambiente de homologação dedicado (pergunta P10); a automação já tenta de novo, de forma controlada, nesses casos |
| Evidência | [instabilidade-503-execucoes.txt](evidencias/instabilidade-503-execucoes.txt): testes CT-C08, CT-C10, CT-P03 e CT-E02 interrompidos por 503 · página "heavy load" registrada na exploração ([API](exploracao-api.md), item 4) |

### OBS-14: Lista de marcas da API repete a marca a cada produto

| Campo | Conteúdo |
|---|---|
| Tipo | Melhoria |
| Severidade | Média |
| Passos | `GET /api/brandsList` |
| Esperado | Uma entrada por marca (8) |
| Obtido | 34 entradas (uma por produto), com ids diferentes para a mesma marca |
| Impacto | Quem consome a API precisa remover as duplicatas; o id da marca não é confiável |
| Sugestão | Devolver marcas únicas, com id próprio |
| Evidência | Teste CT-P08 (compara as marcas únicas com as dos produtos) · requisição: `GET /api/brandsList` → 34 itens, 8 marcas distintas |

### OBS-22: Cadastro aceita dados inválidos

| Campo | Conteúdo |
|---|---|
| Tipo | Bug (validação de dados) |
| Severidade | Média |
| Passos | `POST /api/createAccount` com dados fictícios e **um** campo inválido por vez: e-mail sem `@`, dia 32, mês 13, ano 3000, telefone com letras |
| Esperado | `responseCode` 400 com mensagem do campo inválido; conta não criada (premissa A10) |
| Obtido | Todos criam a conta: `{"responseCode": 201, "message": "User created!"}`. Também foi aceito um nome com 300 caracteres (o limite depende da pergunta P11) |
| Impacto | Clientes que não podem ser contatados (e-mail inválido); dados de nascimento impossíveis em relatórios; risco de quebrar integrações que confiam no cadastro |
| Sugestão | Validar formato no servidor (e-mail, data real e no passado, telefone numérico) e definir tamanhos máximos |
| Evidência | Teste `[FALHA ESPERADA - CT-A12]` (data-driven, um teste por campo inválido) · exploração de 26/11/2026: as 7 tentativas retornaram 201 e as contas foram apagadas em seguida |

---

## 🟢 Baixas

| ID | Tipo | Observação | Passos → Obtido | Esperado / Sugestão | Evidência |
|---|---|---|---|---|---|
| OBS-15 | Bug | Busca não ignora espaços | `search_product=" Top "` → 0 a 7 resultados; `"Top"` → 14 | Remover espaços do começo e do fim do termo | Teste `[FALHA ESPERADA - CT-P06]` |
| OBS-16 | Bug | Quantidade decimal ou texto gera erro 500 | `/add_to_cart/4?quantity=1.5` → 500 | Mensagem de validação, sem erro de servidor | Teste `[FALHA ESPERADA - CT-C06]` · requisição (exploração, [tela](exploracao-tela.md) item 6) |
| OBS-17 | Bug | Remover item que não está no carrinho gera 500 | `/delete_cart/7` com carrinho sem o item → 500 | Ignorar ou responder 404 | Requisição (exploração, [tela](exploracao-tela.md) item 10) |
| OBS-18 | Melhoria | Quantidade não é editável no carrinho | Campo é só exibição | Permitir alterar a quantidade no carrinho | [carrinho-sem-total-geral.png](evidencias/carrinho-sem-total-geral.png) |
| OBS-19 | Regra que falta | Telefone enviado no cadastro não volta na consulta | `createAccount` com `mobile_number` → `getUserDetailByEmail` sem o campo | Confirmar com o PO (P9): minimização proposital ou dado perdido | Requisição (exploração, [API](exploracao-api.md) item 14) |
| OBS-20 | Melhoria | Busca não considera marca nem categoria | "Polo" → 1 de 6 produtos da marca | Confirmar com o PO (P7) | Requisição (exploração, [tela](exploracao-tela.md), frente 2, item 8) |
| OBS-21 | Bug | API devolve JSON com `Content-Type: text/html` | Cabeçalho de `GET /api/productsList` | `application/json` | Teste `[FALHA ESPERADA - CT-A13]` · requisição (exploração, [API](exploracao-api.md) item 1) |

**Melhoria para testabilidade (não numerada):** só login e pagamento têm atributos `data-qa`. Recomenda-se incluir `data-qa` no carrinho e no catálogo, que hoje dependem de classes CSS. Isso reduz a manutenção e os testes instáveis.

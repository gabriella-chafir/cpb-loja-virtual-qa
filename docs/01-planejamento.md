# 1. Planejamento e dúvidas de negócio

**Contexto:** o CPB vai receber de um fornecedor um módulo de loja virtual e precisa decidir se **aceita a entrega** e **o que volta para correção**.
Não existe documento de requisitos. Por isso, este documento registra:
1. os riscos de cada frente, em ordem;
2. as perguntas que eu levaria ao PO e ao dev;
3. as premissas que adotei onde faltou regra.

Tudo aqui se apoia no que foi observado nas explorações ([API](exploracao-api.md) e [tela](exploracao-tela.md)), feitas em 26/11/2026.

---

## 1.1 Como priorizei

Critério: **impacto no negócio × chance de acontecer**, com peso extra para o que já foi **confirmado com evidência**.

- **Impacto alto:** dinheiro errado, dado pessoal exposto, cliente impedido de comprar.
- **Chance alta:** acontece no caminho normal do cliente, sem precisar de nada técnico.

## 1.2 Ordem das frentes

| Prioridade | Frente | Por que nesta posição |
|---|---|---|
| **1** | **3. API de conta e dado pessoal** | Risco legal (LGPD): **qualquer pessoa que saiba o e-mail lê nome, data de nascimento e endereço** pela API, sem senha. Afeta todos os clientes cadastrados, não só quem compra. Fica em 1º porque o dano é **irreversível** (dado vazado não volta atrás, já uma fatura errada pode ser reemitida), basta o e-mail para explorar e, para uma instituição como o CPB, há impacto legal (ANPD) e de imagem. |
| **2** | **4. Compra de ponta a ponta** | É onde o dinheiro entra. **Confirmado: a fatura é gerada com o valor que estiver no endereço** (`/download_invoice/1` gera uma fatura de 1, sem login e sem compra). Isso explica a fatura de total 0 vista numa compra de Rs. 900. Somam-se o checkout aberto sem login e o pedido sem número. |
| **3** | **1. Carrinho de visitante** | Alimenta a compra. Aceita **quantidade negativa (total negativo, que chega ao checkout e reduz o valor a pagar)** e **trava com produto inexistente**. A chance de acontecer é menor que a das frentes 4 e 3: exige digitar valor inválido ou alterar um link. |
| **4** | **2. Catálogo e busca** | Tela e API **contam a mesma história**: 34 produtos e 13 buscas iguais. Restam só pontos de regra (espaços, busca por marca), sem perda de dinheiro nem de dado. |

## 1.3 Riscos por frente (em ordem dentro de cada frente)

### Frente 3: API de conta e dado pessoal

| # | Risco | Evidência / situação | Impacto |
|---|---|---|---|
| R3.1 | Dado pessoal exposto sem autenticação | Confirmado: `getUserDetailByEmail` devolve endereço e nascimento só com o e-mail | Crítico: LGPD |
| R3.2 | Status HTTP sempre 200, mesmo em erro | Confirmado em todos os endpoints testados | Alto: monitoramento, integrações e clientes da API não percebem falhas |
| R3.3 | Servidor em modo depuração (`DEBUG = True`) | Confirmado: erros 500 mostram versões, caminhos e código | Alto: facilita ataque |
| R3.4 | Cadastro duplicado quebra com erro 500 | Confirmado no envio final do formulário da tela | Médio |
| R3.5 | Ciclo de vida da conta (criar, consultar, entrar, atualizar, apagar) | Funciona; automatizado | Baixo hoje, mas é a base dos outros testes (regressão) |
| R3.6 | Cadastro aceita dados inválidos | Confirmado: e-mail sem `@`, dia 32, mês 13, ano 3000 e telefone com letras criam a conta (201) | Médio: base de clientes com dados inúteis (e-mail sem como contatar), relatórios e integrações quebrados |

### Frente 4: Compra de ponta a ponta

| # | Risco | Evidência / situação | Impacto |
|---|---|---|---|
| R4.1 | Fatura com valor diferente do cobrado | **Confirmado**: a fatura usa o valor do endereço (`/download_invoice/{valor}`), e não o pedido gravado. `/download_invoice/1` gera uma fatura de 1 sem login e sem compra ([evidência](evidencias/fatura-gerada-pela-url-valor-1.txt)). Na exploração manual saiu uma fatura de total 0 para uma compra de Rs. 900 (URL `/payment_done/0`). No fluxo automatizado normal a fatura sai correta, porque o endereço recebe o total certo | Crítico: comprovante falsificável, problema financeiro e fiscal |
| R4.2 | Pedido sem número/identificação | Confirmado: tela final sem número; URL `/payment_done/0` | Alto: sem rastreio nem atendimento ao cliente |
| R4.3 | Checkout acessível sem login e com carrinho vazio | Confirmado: `/checkout` abre com Rs. 0 e botão "Place Order" | Alto: pedido vazio ou de usuário anônimo |
| R4.4 | Itens com quantidade inválida (negativa) chegarem ao pagamento | **Confirmado** (CT-E10): o item com quantidade -1 entra no pedido e desconta do total (Rs. 2000 virou Rs. 950) | Crítico: o cliente paga menos que o preço (OBS-03) |
| R4.5 | Anúncio cobrindo o botão de concluir compra | Observado no checkout | Médio: abandono de compra |

### Frente 1: Carrinho de visitante

| # | Risco | Evidência / situação | Impacto |
|---|---|---|---|
| R1.1 | Quantidade negativa ou zero aceita | Confirmado: -2 resulta em total Rs. -800; 0 cria linha "fantasma"; o negativo chega ao checkout (ver R4.4) | Crítico |
| R1.2 | Produto inexistente trava o carrinho | Confirmado: erro 500 até remover o item ou limpar os dados | Alto: cliente perde o carrinho |
| R1.3 | Sem limite de quantidade/estoque | Confirmado: 99.999 unidades aceitas | Médio (depende de regra, ver P5) |
| R1.4 | Sem total geral no carrinho | Confirmado | Médio: cliente não sabe quanto vai pagar antes do checkout |
| R1.5 | Quantidade decimal ou texto gera erro 500 | Confirmado | Baixo: carrinho não é alterado |

### Frente 2: Catálogo e busca

| # | Risco | Evidência / situação | Impacto |
|---|---|---|---|
| R2.1 | Tela e API divergirem (preço, nome, marca) | Hoje batem (34/34); **automatizado** para pegar regressão | Alto, se acontecer: preço diferente na compra |
| R2.2 | Busca não ignora espaços | Confirmado: " top " traz 7 e "top" traz 14 | Baixo |
| R2.3 | Busca não considera marca/categoria | "Polo" traz 1 de 6 produtos | Baixo (depende de regra, ver P7) |
| R2.4 | Lista de marcas com repetição | `brandsList`: 34 itens para 8 marcas | Baixo |

---

## 1.4 Perguntas para o PO e o dev

| # | Para | Pergunta | Como a resposta muda o meu teste |
|---|---|---|---|
| P1 | PO | A fatura deve trazer o quê, além do total: itens, número do pedido, endereço? | Define o que o teste de compra confere na fatura. Hoje confiro só o total. |
| P2 | Dev | O "0" em `/payment_done/0` é o id do pedido? | Se for, todos os pedidos têm o mesmo id, e o defeito R4.2 sobe para crítico. Se não for, viro o teste para "existe um número de pedido na tela". |
| P3 | PO | Quem pode consultar os dados de uma conta pela API? | Se só o dono (com login/token), o teste vira "consultar sem credencial deve ser negado" e R3.1 vira bug confirmado. Se for uso interno, o teste passa a verificar que a API não está exposta publicamente. |
| P4 | Dev | A API deve usar o status HTTP correto (400, 404, 405...) ou o padrão é sempre 200 com `responseCode`? | Se o padrão for 200, retiro o teste de falha esperada e documento como decisão de projeto. Se não, ele vira bug e o teste continua. |
| P5 | PO | Existe limite de quantidade por item ou controle de estoque? | Define os valores-limite do carrinho (ex.: máximo 10). Hoje uso só "mínimo 1" como premissa. |
| P6 | PO | Visitante pode chegar ao checkout? Em que momento o login é exigido? | Define se o teste de `/checkout` sem login espera redirecionamento para o login ou mensagem de carrinho vazio. |
| P7 | PO | A busca deve encontrar por nome apenas, ou também por marca e categoria? | Muda a tabela de cenários da busca (partição: nome / marca / categoria). |
| P8 | PO | O carrinho de visitante deve ir para a conta após o login? | Acrescenta um cenário de transição de estado: visitante → logado, carrinho preservado. |
| P9 | PO | O telefone é pedido no cadastro, mas não volta na consulta. É proposital? | Se for proposital (minimização de dado), vira ponto positivo no relatório. Se não, vira bug de dado perdido. |
| P10 | Dev | O ambiente de homologação terá a mesma instabilidade (página "heavy load")? | Define a política de nova tentativa na pipeline e o que conta como teste instável. |
| P11 | PO | Quais são os formatos e tamanhos máximos dos campos do cadastro (nome, telefone, CEP)? | Hoje testo só o formato mínimo (A10). Com a regra, incluo os valores-limite de tamanho (ex.: máximo e máximo + 1). |

## 1.5 Premissas adotadas (onde faltou regra)

| # | Premissa | Por quê |
|---|---|---|
| A1 | Quantidade no carrinho: inteiro, **mínimo 1**. Zero, negativo, decimal e texto devem ser recusados com mensagem, sem erro 500. | O próprio campo da tela já declara `min=1`; estou cobrando que o sistema respeite o que ele mesmo anuncia. |
| A2 | Fatura = total do checkout. | Comprovante de compra precisa refletir o valor pago. |
| A3 | Status HTTP deve ser igual ao `responseCode` do corpo. | Padrão de mercado para APIs REST; a própria API já informa o código certo no corpo. |
| A4 | Dado pessoal só pode ser lido pelo dono da conta. | LGPD (princípios de necessidade e segurança). |
| A5 | Erro nunca deve mostrar detalhes internos do servidor. | Boa prática de segurança (OWASP). |
| A6 | Tela e API devem mostrar o mesmo produto, preço, marca e categoria. | É o critério da frente 2 no próprio desafio. |
| A7 | Busca não diferencia maiúsculas e ignora espaços no começo e no fim. | Comportamento esperado pelo usuário; a primeira parte já acontece hoje. |
| A8 | Checkout exige login e carrinho com itens. | Não existe pedido sem cliente e sem item. |
| A9 | Preços na moeda exibida pelo site (Rs.), sem conversão. | O site não oferece outra moeda; fica fora do escopo. |
| A10 | Cadastro valida formato: e-mail com `@` e domínio; data de nascimento real e no passado; telefone só com dígitos. | Validação mínima esperada de qualquer cadastro; o tamanho máximo de cada campo fica como pergunta (P11). |

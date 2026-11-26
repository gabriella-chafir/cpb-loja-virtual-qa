# Exploração da tela (26/11/2026)

Exploração das frentes 1 (carrinho de visitante) e 2 (catálogo e busca), sem login.
O carrinho foi testado pela tela e também pela mesma chamada que o botão "Add to cart" faz (`GET /add_to_cart/{id}?quantity={n}`), usando uma sessão nova em cada caso para um não interferir no outro.

> Registro da exploração feita antes da automação. Os itens marcados como **candidato** foram analisados e viraram as observações oficiais em [05-observacoes.md](05-observacoes.md), com severidade e evidência.

## Frente 1: Carrinho de visitante

| # | Ação | Resultado obtido | Leitura |
|---|---|---|---|
| 1 | Adicionar produto 1 com quantidade 3 | Carrinho: 3 × Rs. 500 = Rs. 1500 | OK |
| 2 | Adicionar o mesmo produto de novo, quantidade 2 | Mesma linha, quantidade 5, total Rs. 2500 | OK (soma, não duplica a linha) |
| 3 | Quantidade **0** | Aceita: linha com quantidade 0 e total Rs. 0 | **Candidato**: item "fantasma" no carrinho |
| 4 | Quantidade **-2** pela tela | Aceita: linha com quantidade -2 e total **Rs. -800** ([print](evidencias/carrinho-quantidade-negativa.jpg)) | **Candidato (bug alto)**: o campo tem `min=1`, mas não é validado; o total negativo pode reduzir o valor do pedido |
| 5 | Quantidade **99999** | Aceita: total Rs. 39.999.600 | **Candidato**: não existe limite nem checagem de estoque (pergunta ao PO) |
| 6 | Quantidade **1.5** ou **abc** | Erro 500 na chamada; o carrinho não muda | **Candidato**: erro de servidor em vez de mensagem de validação |
| 7 | Produto **inexistente** (id 9999) | A página do carrinho quebra com **erro 500** e só volta a funcionar removendo o item ou limpando os dados do site ([print](evidencias/carrinho-produto-inexistente-erro-500.jpg)) | **Candidato (bug alto)**: um link adulterado trava o carrinho |
| 8 | A página de erro do item 7 | Mostra `DEBUG = True`, versão do Django (3.2.8), versão do Python, caminhos do servidor e trecho do código | **Candidato (risco de segurança alto)**: o servidor está em modo de depuração e expõe detalhes internos |
| 9 | Remover um item do carrinho | Resposta "Cart removed"; só aquele item sai e os outros ficam | OK |
| 10 | Remover um item que não está no carrinho | Erro 500 | **Candidato** (baixo): deveria ser ignorado ou responder 404 |

## Frente 2: Catálogo e busca (tela × API)

| # | Comparação | Resultado | Leitura |
|---|---|---|---|
| 1 | Lista de produtos da tela × `GET /api/productsList` | 34 × 34; mesmos ids, nomes e preços | OK |
| 2 | Página de detalhe de cada produto × API (nome, preço, marca, categoria) | Os 34 batem | OK |
| 3 | Contagem por marca na lateral × produtos por marca na API × página da marca | Batem (ex.: Polo 6, H&M 5, Biba 5) | OK |
| 4 | `GET /api/brandsList` | Devolve 34 itens para 8 marcas: a mesma marca aparece várias vezes, com ids diferentes | **Candidato**: lista de marcas duplicada (pergunta ao PO: é uma lista de marcas ou de produto→marca?) |
| 5 | Busca na tela × `POST /api/searchProduct` (13 termos: top, TOP, jeans, Polo, Women, dress, a, %, termo inexistente etc.) | Tela e API devolvem exatamente os mesmos produtos em todos os termos | OK: as duas "contam a mesma história" |
| 6 | Busca maiúscula × minúscula (`top` × `TOP`) | Mesmo resultado (14) | OK |
| 7 | Busca com espaços (` top `) | 7 resultados, contra 14 sem os espaços | **Candidato**: o termo não é limpo (trim) antes da busca |
| 8 | Busca por marca (`Polo`) | 1 resultado, mas a marca tem 6 produtos | **Pergunta ao PO**: a busca deveria considerar a marca? |
| 9 | Busca por público (`Women`) | 2 resultados, mas existem vários produtos femininos | **Pergunta ao PO**: a busca deveria considerar a categoria? |

## Instabilidade do ambiente

- Durante a exploração, a página "This website is under heavy load (queue full)" apareceu várias vezes, tanto na tela quanto na API.
- Uma página de produto (id 33) falhou uma vez e funcionou na tentativa seguinte.
- Consequência: a automação precisa tratar esse caso (já trata na API) e o `DECISOES.md` deve explicar como lidar com testes instáveis.

## Frente 4: Compra de ponta a ponta (exploração manual, Gabriella)

Feita manualmente: a IA não preenche dados de cartão nem senha em site de terceiros. Cartão de teste `4111 1111 1111 1111`.

| # | Ação | Resultado obtido | Leitura |
|---|---|---|---|
| 1 | Cadastro pela tela | "Account created!" | OK |
| 2 | Envio do cadastro repetido com um e-mail que já existe (etapa final) | **Erro 500** `IntegrityError` com página de depuração | **Candidato (bug)**: deveria mostrar "e-mail já cadastrado". Reforça o risco do `DEBUG = True` |
| 3 | Carrinho com 2 itens (500 + 400) | Total por linha correto, **sem total geral** | **Candidato (regra que falta)** |
| 4 | Quantidade no carrinho | Só exibe, não dá para editar | **Melhoria / pergunta ao PO** |
| 5 | Checkout logado | Itens corretos, Total Amount Rs. 900 | OK |
| 6 | Anúncio no checkout | Cobre o botão "Place Order" | **Candidato (risco)**: atrapalha concluir a compra |
| 7 | `/checkout` aberto direto, **sem login e com carrinho vazio** | Página abre com endereço em branco, total Rs. 0 e botão "Place Order" ([print](evidencias/checkout-sem-login-carrinho-vazio.jpg)) | **Candidato (bug)**: deveria exigir login e carrinho com itens |
| 8 | Pedido confirmado | "Order placed!", URL `/payment_done/0`, **sem número do pedido** | **Candidato (regra que falta)**; o "0" na URL vira pergunta ao dev |
| 9 | Fatura (Download Invoice) | "Your total purchase amount is **0**" para uma compra de Rs. 900 | **Candidato (bug crítico)**: comprovante com valor errado. A evidência oficial virá do teste automatizado, com dados fictícios |
| 10 | Delete Account | Conta apagada (confirmado pela API: 404) | OK |

**Lição registrada:** o autocompletar do navegador preencheu o nome real em 2 cadastros. As duas contas foram apagadas e confirmadas pela API. Nos testes manuais, conferir campo a campo antes de enviar.

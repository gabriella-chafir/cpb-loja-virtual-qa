# Exploração inicial da API (26/11/2026)

Chamadas manuais feitas antes de automatizar, para confirmar como a API se comporta de verdade.
Todos os dados são fictícios (conta `QA_...`, e-mail `qa_gabi_<timestamp>@example.com`), e a conta foi apagada no final.

> Registro da exploração feita antes da automação. Os itens marcados como **candidato** foram analisados e viraram as observações oficiais em [05-observacoes.md](05-observacoes.md), com severidade e evidência.

## O que foi observado

| # | Requisição | Resposta (HTTP / corpo) | Leitura |
|---|---|---|---|
| 1 | `GET /api/productsList` | 200 / `responseCode: 200`, lista de produtos | OK. Porém `Content-Type: text/html`, embora o corpo seja JSON |
| 2 | `POST /api/productsList` | **200** / `responseCode: 405`, "This request method is not supported." | **Candidato → OBS-07**: o status HTTP não acompanha o código do corpo |
| 3 | `PUT /api/brandsList` | **200** / `responseCode: 405` | Mesmo padrão do item 2 |
| 4 | `GET /api/brandsList` | página HTML "This website is under heavy load (queue full)" | **Candidato (risco)**: instabilidade do ambiente; a automação tenta de novo |
| 5 | `POST /api/searchProduct` sem `search_product` | 200 / `responseCode: 400`, parâmetro ausente | Mensagem clara; status HTTP de novo 200 |
| 6 | `POST /api/createAccount` | 200 / `responseCode: 201`, "User created!" | OK |
| 7 | `POST /api/createAccount` com o mesmo e-mail | 200 / `responseCode: 400`, "Email already exists!" | OK (bloqueia duplicado) |
| 8 | `GET /api/getUserDetailByEmail?email=...` | 200 / devolve nome, data de nascimento, empresa e endereço completo | **Candidato → OBS-01 (dado pessoal)**: qualquer pessoa que saiba o e-mail lê os dados pessoais, **sem senha nem token** |
| 9 | `POST /api/verifyLogin` com senha errada | 200 / `responseCode: 404`, "User not found!" | Mensagem não diferencia senha errada de usuário inexistente (bom para segurança); código 404 é discutível (pergunta ao PO) |
| 10 | `DELETE /api/verifyLogin` | 200 / `responseCode: 405` | Mesmo padrão do item 2 |
| 11 | `PUT /api/updateAccount` | 200 / `responseCode: 200`, "User updated!", alteração refletida na consulta | OK |
| 12 | `DELETE /api/deleteAccount` com senha errada | 200 / `responseCode: 404`, "Account not found!" | Não apaga (correto), mas diz "não encontrada" para uma conta que existe |
| 13 | `DELETE /api/deleteAccount` correto | 200 / `responseCode: 200`, "Account deleted!"; consulta seguinte dá 404 | OK |
| 14 | Cadastro aceita `mobile_number`, mas a consulta não devolve esse campo | — | Pergunta ao PO: é proposital (minimização de dado) ou o campo se perdeu? |

## Impacto na automação

- O Cypress recebe o corpo como texto (por causa do `Content-Type`), então o `httpClient` converte para JSON.
- O resultado real é conferido sempre pelo `responseCode` do corpo (`expectApiResult`).
- A regra "o status HTTP deve ser igual ao `responseCode`" virou um teste de **falha esperada** (`cypress/e2e/expected-failures`).
- Quando aparece a página de sobrecarga, o `httpClient` tenta de novo (até 3 vezes) antes de falhar.
- A API aceita formulário (`form: true`); não é preciso enviar multipart.

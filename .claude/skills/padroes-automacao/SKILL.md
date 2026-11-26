---
name: padroes-automacao
description: Garante que todo código de automação deste projeto (Cypress + TypeScript) siga os padrões de docs/PADROES.md. Use SEMPRE que for criar, alterar, revisar ou refatorar testes, Page Objects, Services, seletores, factories, schemas ou qualquer arquivo em cypress/; também quando pedirem para "automatizar um cenário", "criar um teste", "revisar o código" ou "ver se está no padrão".
---

# Padrões de automação do projeto

## Antes de escrever ou mudar qualquer código

1. **Leia `docs/PADROES.md` inteiro.** Ele é a fonte da verdade. Não confie na memória nem em convenções genéricas de Cypress quando elas forem diferentes do documento.
2. Leia um arquivo existente do mesmo tipo (um teste, uma Page, um Service) e siga o mesmo estilo.
3. Se o pedido for um cenário novo, confira se ele existe em `docs/02-cenarios.md`. Se não existir, proponha a linha (ID `CT-xx`, técnica, risco e tipo de execução) antes de codificar.

## Enquanto escreve

- Coloque cada peça no lugar definido na seção "Onde colocar cada coisa" de `docs/PADROES.md`.
- Respeite as regras de dados (seção 3): só dados fictícios, conta por `cy.createAccountViaApi()`, nada fixo, limpeza garantida.
- Se precisar de algo que o padrão não cobre, **pare e pergunte** em vez de inventar um padrão novo. Se a pessoa aprovar, atualize `docs/PADROES.md` junto.

## Depois de escrever

1. Rode:
   ```
   npm run typecheck
   npm run lint
   npm run format
   ```
   Corrija até não sobrar erro.
2. Passe o **checklist de revisão** (seção 10 de `docs/PADROES.md`) item por item.
3. Responda com um relatório curto:

   ```
   Padrões: ✅ todos atendidos | ⚠️ pendências abaixo
   - [item do checklist que não foi atendido] → arquivo:linha → o que fazer
   Testes a rodar: <specs afetados>
   ```

## Quando o pedido for só "revisar" ou "ver se está no padrão"

- Não altere nada sem pedir. Leia `docs/PADROES.md`, percorra os arquivos indicados (ou `cypress/` inteiro) e devolva o relatório acima com cada desvio, o arquivo e a linha.
- Atenção especial a:
  - seletor fora de `support/config/selectors.ts`;
  - `cy.wait(número)`;
  - id ou valor esperado fixo;
  - teste sem ID `CT-xx`;
  - falha esperada sem `retries: 0`;
  - dado real.

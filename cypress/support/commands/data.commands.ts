import { AccountService } from '../api/accountService';
import { buildAccount } from '../factories/accountFactory';
import type { Account } from '../types';

Cypress.Commands.add('createAccountViaApi', (overrides: Partial<Account> = {}) => {
  const account = buildAccount(overrides);
  cy.trackAccount(account);

  return AccountService.create(account).then(({ body }) => {
    expect(body.responseCode, 'criação da conta (preparação do teste)').to.eq(201);
    return cy.wrap(account, { log: false });
  });
});

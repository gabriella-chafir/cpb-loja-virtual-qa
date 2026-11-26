import { AccountService } from '../api/accountService';
import type { Credentials } from '../types';

// Lista das contas criadas no teste atual. Fica em window porque support e spec
// são empacotados separadamente e não compartilham variáveis de módulo.
declare global {
  interface Window {
    __accountsToDelete?: Credentials[];
  }
}

const tracked = (): Credentials[] => (window.__accountsToDelete ??= []);

/** Registra uma conta para ser apagada no afterEach global (roda mesmo se o teste falhar). */
Cypress.Commands.add('trackAccount', ({ email, password }: Credentials) => {
  tracked().push({ email, password });
});

/**
 * Apaga só as contas que o próprio teste criou (precisa de e-mail + senha, então
 * nunca alcança contas de outras pessoas). Não faz asserção: limpeza não deve
 * mascarar o resultado do teste. Conta já apagada pelo próprio teste devolve 404 e tudo bem.
 */
Cypress.Commands.add('cleanupTrackedAccounts', () => {
  const accounts = [...tracked()];
  tracked().length = 0;
  accounts.forEach((credentials) => {
    AccountService.delete(credentials).then(({ body }) => {
      cy.log(`Limpeza ${credentials.email}: ${JSON.stringify(body)}`);
    });
  });
});

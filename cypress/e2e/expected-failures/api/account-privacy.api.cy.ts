import { AccountService } from '../../../support/api/accountService';

// FALHA ESPERADA: descreve o comportamento correto e falha hoje (docs/05-observacoes.md).
describe('Falha esperada | API | Dado pessoal', { retries: 0 }, () => {
  it('[FALHA ESPERADA - CT-A09] não deve devolver dados pessoais só com o e-mail, sem credencial', () => {
    cy.createAccountViaApi().then((account) => {
      // Requisição de "outra pessoa": só o e-mail, sem senha nem token.
      AccountService.getByEmail(account.email).then(({ body }) => {
        expect(body, 'resposta não deve conter o usuário').to.not.have.property('user'); // hoje contém
      });
    });
  });
});

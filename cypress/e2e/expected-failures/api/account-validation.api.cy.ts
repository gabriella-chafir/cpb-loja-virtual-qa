import { AccountService } from '../../../support/api/accountService';
import { buildAccount } from '../../../support/factories/accountFactory';
import { INVALID_ACCOUNT_SCENARIOS } from './scenarios/invalid-account.scenarios';

// FALHA ESPERADA: descreve o comportamento correto e falha hoje (docs/05-observacoes.md, OBS-22).
describe('Falha esperada | API | Validação do cadastro', { retries: 0 }, () => {
  INVALID_ACCOUNT_SCENARIOS.forEach(({ field, invalid }) => {
    it(`[FALHA ESPERADA - CT-A12] cadastro com ${field} deve ser recusado`, () => {
      const valid = buildAccount();
      const account = { ...valid, ...invalid(valid) };
      cy.trackAccount(account); // hoje a conta é criada, então precisa ser apagada no final

      AccountService.create(account).then(({ body }) => {
        expect(body.responseCode, `cadastro com ${field}`).to.eq(400); // hoje vem 201
      });
    });
  });
});

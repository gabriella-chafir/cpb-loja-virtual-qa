import messages from '../../../fixtures/messages.json';
import { AccountService } from '../../../support/api/accountService';
import { buildAccount } from '../../../support/factories/accountFactory';
import { userDetailSchema } from '../../../support/schemas/apiSchemas';
import { expectApiResult } from '../../../support/utils/apiAsserts';
import { validateSchema } from '../../../support/utils/schemaValidator';

describe('Regressão | API | Ciclo de vida da conta', () => {
  it('CT-A01 deve criar, consultar, entrar, atualizar e apagar a mesma conta', () => {
    const account = buildAccount();
    cy.trackAccount(account); // se algum passo falhar, o afterEach global apaga a conta

    AccountService.create(account).then((response) => {
      expectApiResult(response, 201, messages.userCreated);
    });

    AccountService.getByEmail(account.email).then((response) => {
      expectApiResult(response, 200);
      validateSchema(userDetailSchema, response.body);
      expect(response.body.user).to.deep.include({
        name: account.name,
        email: account.email,
        first_name: account.firstname,
        last_name: account.lastname,
        company: account.company,
        city: account.city,
      });
      expect(response.body.user, 'a senha nunca é devolvida').to.not.have.property('password');
    });

    AccountService.verifyLogin(account).then((response) => {
      expectApiResult(response, 200, messages.userExists);
    });

    const updated = { ...account, company: 'QA Empresa Atualizada', city: 'Outra Cidade Ficticia' };
    AccountService.update(updated).then((response) => {
      expectApiResult(response, 200, messages.userUpdated);
    });
    AccountService.getByEmail(account.email).then(({ body }) => {
      expect(body.user).to.deep.include({ company: updated.company, city: updated.city });
    });

    AccountService.delete(account).then((response) => {
      expectApiResult(response, 200, messages.accountDeleted);
    });
    AccountService.getByEmail(account.email).then((response) => {
      expectApiResult(response, 404, messages.accountNotFoundByEmail);
    });
    AccountService.verifyLogin(account).then((response) => {
      expectApiResult(response, 404, messages.userNotFound);
    });
    AccountService.delete(account).then((response) => {
      expectApiResult(response, 404, messages.accountNotFound);
    });
  });
});

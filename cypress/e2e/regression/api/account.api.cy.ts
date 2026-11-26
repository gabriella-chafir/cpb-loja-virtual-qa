import messages from '../../../fixtures/messages.json';
import { AccountService } from '../../../support/api/accountService';
import { buildAccount } from '../../../support/factories/accountFactory';
import type { Account } from '../../../support/types';
import { expectApiResult } from '../../../support/utils/apiAsserts';
import { LOGIN_SCENARIOS } from './scenarios/login.scenarios';

describe('Regressão | API | Conta', () => {
  it('CT-A02 não deve criar conta com e-mail já usado', () => {
    cy.createAccountViaApi().then((account) => {
      AccountService.create(buildAccount({ email: account.email })).then((response) => {
        expectApiResult(response, 400, messages.emailExists);
      });
    });
  });

  LOGIN_SCENARIOS.forEach(({ rule, credentials, responseCode, message }) => {
    it(`CT-A03 login: ${rule}`, () => {
      cy.createAccountViaApi().then((account) => {
        AccountService.verifyLogin(credentials(account)).then((response) => {
          expectApiResult(response, responseCode, message);
        });
      });
    });
  });

  it('CT-A04 não deve apagar a conta com senha errada', () => {
    cy.createAccountViaApi().then((account) => {
      AccountService.delete({ email: account.email, password: 'senha_errada_qa' }).then(
        (response) => {
          expectApiResult(response, 404, messages.accountNotFound);
        },
      );

      AccountService.getByEmail(account.email).then((response) => {
        expectApiResult(response, 200);
        expect(response.body.user.email, 'a conta continua existindo').to.eq(account.email);
      });
    });
  });

  // CT-A05: parâmetro obrigatório ausente (data-driven).
  // No cadastro, envia todos os outros campos e tira só o e-mail, para isolar a validação
  // desse campo (a API valida um campo por vez: sem corpo nenhum, ela reclama primeiro do "name").
  const withoutEmail = (): Partial<Account> => {
    const account: Partial<Account> = buildAccount();
    delete account.email;
    return account;
  };
  [
    {
      endpoint: 'POST /createAccount',
      call: () => AccountService.create(withoutEmail()),
      message: messages.emailMissingPost,
    },
    {
      endpoint: 'GET /getUserDetailByEmail',
      call: () => AccountService.getByEmail(),
      message: messages.emailMissingGet,
    },
    {
      endpoint: 'DELETE /deleteAccount',
      call: () => AccountService.delete({ password: 'qualquer' }),
      message: messages.emailMissingDelete,
    },
  ].forEach(({ endpoint, call, message }) => {
    it(`CT-A05 ${endpoint} sem e-mail deve responder 400`, () => {
      call().then((response) => {
        expectApiResult(response, 400, message);
      });
    });
  });

  it('CT-A06 consultar e atualizar conta inexistente deve responder 404', () => {
    const ghost = buildAccount(); // nunca é criada

    AccountService.getByEmail(ghost.email).then((response) => {
      expectApiResult(response, 404, messages.accountNotFoundByEmail);
    });
    AccountService.update(ghost).then((response) => {
      expectApiResult(response, 404, messages.accountNotFound);
    });
  });
});

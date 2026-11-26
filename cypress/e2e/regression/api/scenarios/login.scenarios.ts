import messages from '../../../../fixtures/messages.json';
import type { Account, Credentials } from '../../../../support/types';

/**
 * Tabela de decisão do login (docs/02-cenarios.md, CT-A03).
 * Cada linha monta as credenciais a partir da conta criada no teste: nada fixo.
 */
export type LoginScenario = {
  rule: string;
  credentials: (account: Account) => Partial<Credentials>;
  responseCode: number;
  message: string;
};

export const LOGIN_SCENARIOS: LoginScenario[] = [
  {
    rule: 'R1 e-mail e senha corretos',
    credentials: ({ email, password }) => ({ email, password }),
    responseCode: 200,
    message: messages.userExists,
  },
  {
    rule: 'R2 senha errada',
    credentials: ({ email }) => ({ email, password: 'senha_errada_qa' }),
    responseCode: 404,
    message: messages.userNotFound,
  },
  {
    rule: 'R3 e-mail que não existe',
    credentials: ({ email, password }) => ({ email: `nao_existe_${email}`, password }),
    responseCode: 404,
    message: messages.userNotFound,
  },
  {
    rule: 'R4 sem e-mail',
    credentials: ({ password }) => ({ password }),
    responseCode: 400,
    message: messages.loginParamMissing,
  },
  {
    rule: 'R5 sem senha',
    credentials: ({ email }) => ({ email }),
    responseCode: 400,
    message: messages.loginParamMissing,
  },
];

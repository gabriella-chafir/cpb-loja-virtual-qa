import type { Account } from '../../../../support/types';

/**
 * Partição inválida do cadastro (docs/02-cenarios.md, CT-A12; premissa A10).
 * Cada linha muda UM campo de uma conta fictícia válida, para isolar a validação daquele campo.
 */
export type InvalidAccountScenario = {
  field: string;
  invalid: (account: Account) => Partial<Account>;
};

export const INVALID_ACCOUNT_SCENARIOS: InvalidAccountScenario[] = [
  { field: 'e-mail sem @', invalid: ({ email }) => ({ email: email.replace('@', '_at_') }) },
  { field: 'dia 32', invalid: () => ({ birth_date: '32' }) },
  { field: 'mês 13', invalid: () => ({ birth_month: '13' }) },
  {
    field: 'ano de nascimento no futuro',
    invalid: () => ({ birth_year: String(new Date().getFullYear() + 100) }),
  },
  { field: 'telefone com letras', invalid: () => ({ mobile_number: 'abcdefghij' }) },
];

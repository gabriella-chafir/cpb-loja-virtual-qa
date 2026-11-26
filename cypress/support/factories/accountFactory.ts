import { faker } from '@faker-js/faker';
import type { Account } from '../types';

/**
 * Conta 100% fictícia, seguindo as regras do ambiente:
 * nome começa com QA_, e-mail único por execução em domínio de exemplo.
 * A senha é gerada na hora: nenhuma credencial fica salva no repositório.
 */
export const buildAccount = (overrides: Partial<Account> = {}): Account => {
  const unique = `${Date.now()}_${faker.string.alphanumeric(5).toLowerCase()}`;

  return {
    name: `QA_${faker.person.firstName()}`,
    email: `qa_gabi_${unique}@example.com`,
    password: faker.internet.password({ length: 12 }),
    title: 'Mrs',
    birth_date: '10',
    birth_month: '5',
    birth_year: '1995',
    firstname: 'QA',
    lastname: 'Ficticio',
    company: 'QA Ficticia Ltda',
    address1: 'Rua Ficticia, 123',
    address2: '',
    country: 'Canada',
    zipcode: '00000',
    state: 'Estado Ficticio',
    city: 'Cidade Ficticia',
    mobile_number: '0000000000',
    ...overrides,
  };
};

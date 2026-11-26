/// <reference types="cypress" />

import type { Account, Credentials } from './support/types';

declare global {
  namespace Cypress {
    interface Chainable<Subject> {
      trackAccount(credentials: Credentials): Chainable<void>;
      createAccountViaApi(overrides?: Partial<Account>): Chainable<Account>;
      cleanupTrackedAccounts(): Chainable<void>;
    }
  }
}

export {};

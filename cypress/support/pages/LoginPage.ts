import RoutesConfig from '../config/routes';
import Selectors from '../config/selectors';
import type { Credentials } from '../types';

const { login, header } = Selectors;

class LoginPage {
  visit(): this {
    cy.visit(RoutesConfig.pages.login, { retryOnStatusCodeFailure: true });
    cy.get(login.submit).should('be.visible');
    return this;
  }

  login({ email, password }: Credentials): this {
    cy.get(login.email).clear();
    cy.get(login.email).type(email);
    cy.get(login.password).clear();
    cy.get(login.password).type(password, { log: false });
    cy.get(login.submit).click();
    return this;
  }

  get error() {
    return cy.get(login.error);
  }

  get loggedInAs() {
    return cy.get(header.loggedInAs);
  }
}

export default LoginPage;

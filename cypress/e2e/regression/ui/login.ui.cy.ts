import LoginPage from '../../../support/pages/LoginPage';

describe('Regressão | Tela | Login', () => {
  const loginPage = new LoginPage();

  it('CT-E04 login com senha errada deve mostrar erro e continuar deslogado', () => {
    cy.createAccountViaApi().then((account) => {
      loginPage.visit().login({ email: account.email, password: 'senha_errada_qa' });

      loginPage.error.should('be.visible').and('contain.text', 'incorrect');
      loginPage.loggedInAs.should('not.exist');
    });
  });
});

import CartPage from '../pages/CartPage';
import LoginPage from '../pages/LoginPage';
import ProductDetailsPage from '../pages/ProductDetailsPage';
import type { Account, Product } from '../types';
import { pickProducts, priceOf } from '../utils/catalog';

export type PurchaseContext = {
  account: Account;
  items: Array<{ product: Product; quantity: number }>;
  expectedTotal: number;
};

/**
 * Caminho comum dos testes de compra (frente 4):
 * cria a conta pela API -> entra pela tela -> adiciona 2 produtos sorteados (um com quantidade 2)
 * -> abre o checkout. O valor esperado é calculado com os preços da API.
 * A conta é registrada para limpeza no afterEach global.
 */
export const startPurchase = (): Cypress.Chainable<PurchaseContext> => {
  const loginPage = new LoginPage();
  const productPage = new ProductDetailsPage();
  const cartPage = new CartPage();

  return cy.createAccountViaApi().then((account) => {
    loginPage.visit().login(account);
    loginPage.loggedInAs.should('contain.text', account.name);

    return pickProducts(2).then(([first, second]) => {
      const items = [
        { product: first, quantity: 1 },
        { product: second, quantity: 2 },
      ];
      items.forEach(({ product, quantity }) => productPage.visit(product.id).addToCart(quantity));

      cartPage.visit().proceedToCheckout();

      const expectedTotal = items.reduce((sum, i) => sum + priceOf(i.product) * i.quantity, 0);
      return cy.wrap({ account, items, expectedTotal } as PurchaseContext, { log: false });
    });
  });
};

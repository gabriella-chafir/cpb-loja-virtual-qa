import RoutesConfig from '../config/routes';
import Selectors from '../config/selectors';
import type { CartRow } from '../types';
import { parseCartRows } from '../utils/cartRows';

const { cart } = Selectors;

class CartPage {
  visit(): this {
    cy.visit(RoutesConfig.pages.cart, { retryOnStatusCodeFailure: true });
    // Carrinho que já abre vazio não tem a tabela, só a mensagem "Cart is empty!".
    cy.get(`${cart.table}, ${cart.empty}`).should('exist');
    return this;
  }

  /** Lê todas as linhas do carrinho já convertidas para números. Carrinho vazio -> []. */
  readRows(): Cypress.Chainable<CartRow[]> {
    return cy.get(`${cart.table}, ${cart.empty}`).then(() => parseCartRows(Cypress.$(cart.body)));
  }

  removeItem(productId: number): this {
    cy.intercept('GET', RoutesConfig.intercepts.deleteFromCart).as('deleteCart');
    cy.get(`${cart.delete}[data-product-id="${productId}"]`).click();
    cy.wait('@deleteCart').its('response.statusCode').should('eq', 200);
    cy.get(cart.rowById(productId)).should('not.exist');
    return this;
  }

  get emptyMessage() {
    return cy.get(cart.empty);
  }

  get checkoutModal() {
    return cy.get(cart.checkoutModal);
  }

  proceedToCheckout(): this {
    cy.get(cart.proceedToCheckout).contains('Proceed To Checkout').click();
    return this;
  }
}

export default CartPage;

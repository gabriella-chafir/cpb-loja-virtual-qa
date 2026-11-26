import RoutesConfig from '../config/routes';
import Selectors from '../config/selectors';

const { productDetails } = Selectors;

class ProductDetailsPage {
  visit(id: number): this {
    cy.visit(RoutesConfig.pages.productDetails(id), { retryOnStatusCodeFailure: true });
    cy.get(productDetails.name).should('be.visible');
    return this;
  }

  get name() {
    return cy.get(productDetails.name);
  }

  get price() {
    return cy.get(productDetails.price);
  }

  /** Texto de um campo do bloco de informações, ex.: "Brand" -> "Polo". */
  field(label: 'Category' | 'Brand' | 'Availability' | 'Condition'): Cypress.Chainable<string> {
    return cy
      .get(productDetails.info)
      .contains('p', `${label}:`)
      .invoke('text')
      .then((text) => text.replace(`${label}:`, '').replace(/\s+/g, ' ').trim());
  }

  /**
   * Digita a quantidade e clica em "Add to cart".
   * Espera a requisição que o botão dispara (sem espera fixa) e o modal de confirmação.
   */
  addToCart(quantity: number | string = 1): this {
    cy.intercept('GET', RoutesConfig.intercepts.addToCart).as('addToCart');
    cy.get(productDetails.quantity).clear();
    cy.get(productDetails.quantity).type(String(quantity));
    cy.get(productDetails.addToCart).click();
    cy.wait('@addToCart').its('response.statusCode').should('eq', 200);
    return this;
  }
}

export default ProductDetailsPage;

import RoutesConfig from '../config/routes';
import Selectors from '../config/selectors';
import type { ProductCard } from '../types';

const { products } = Selectors;

class ProductsPage {
  visit(): this {
    cy.visit(RoutesConfig.pages.products, { retryOnStatusCodeFailure: true });
    cy.get(products.title).should('be.visible');
    return this;
  }

  search(term: string): this {
    cy.get(products.searchInput).clear();
    cy.get(products.searchInput).type(term);
    cy.get(products.searchButton).click();
    cy.get(products.title).should('contain.text', 'Searched Products');
    return this;
  }

  /** Clica em "Add to cart" no card do produto, na lista, e espera a requisição terminar. */
  addToCartFromList(productId: number): this {
    cy.intercept('GET', RoutesConfig.intercepts.addToCart).as('addToCart');
    cy.get(`${products.card} ${products.cardAddToCart}[data-product-id="${productId}"]`).click();
    cy.wait('@addToCart').its('response.statusCode').should('eq', 200);
    return this;
  }

  /** Lê a lateral de marcas: { "Polo": 6, "H&M": 5, ... }. */
  readBrandCounts(): Cypress.Chainable<Record<string, number>> {
    return cy.get(products.brandLink).then(($links) =>
      Object.fromEntries(
        $links.toArray().map((link) => {
          const countText = link.querySelector(products.brandCount)?.textContent ?? '';
          const name = (link.textContent ?? '').replace(countText, '').trim();
          return [name, Number(countText.replace(/\D/g, ''))];
        }),
      ),
    );
  }

  openBrand(brand: string): this {
    cy.get(products.brandLink).contains(brand).click();
    cy.get(products.title).should('contain.text', `Brand - ${brand} Products`);
    return this;
  }

  /** Lê os cards exibidos. Lista vazia é um resultado válido (busca sem resultado). */
  readCards(): Cypress.Chainable<ProductCard[]> {
    return cy.get(products.list).then(($list) =>
      $list
        .find(products.card)
        .toArray()
        .map((card) => ({
          id: Number(card.querySelector(products.cardAddToCart)?.getAttribute('data-product-id')),
          name: card.querySelector('p')?.textContent?.trim() ?? '',
          price: card.querySelector('h2')?.textContent?.trim() ?? '',
        })),
    );
  }
}

export default ProductsPage;

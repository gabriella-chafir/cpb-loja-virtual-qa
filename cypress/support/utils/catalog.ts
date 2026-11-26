import { faker } from '@faker-js/faker';
import { ProductsService } from '../api/productsService';
import type { Product } from '../types';
import { parsePrice } from './price';

/**
 * Sorteia produtos DIFERENTES a partir da API (nenhum id fixo no teste).
 * O sorteio amplia a cobertura a cada execução; o produto escolhido vai para o log
 * para quem precisar reproduzir uma falha.
 */
export const pickProducts = (amount: number): Cypress.Chainable<Product[]> =>
  ProductsService.list().then(({ body }) => {
    expect(body.products, 'catálogo com produtos suficientes').to.have.length.of.at.least(amount);
    const chosen = faker.helpers.arrayElements(body.products, amount);
    chosen.forEach((p) => cy.log(`Produto sorteado: #${p.id} ${p.name} (${p.price})`));
    // cy.wrap: dentro de um .then que usou comandos cy, o retorno também precisa ser um comando cy
    return cy.wrap(chosen, { log: false });
  });

export const pickProduct = (): Cypress.Chainable<Product> =>
  pickProducts(1).then((products) => products[0]);

/** Um id que com certeza não existe: maior id do catálogo + 1000. */
export const nonExistentProductId = (): Cypress.Chainable<number> =>
  ProductsService.list().then(({ body }) => Math.max(...body.products.map((p) => p.id)) + 1000);

export const priceOf = (product: Product): number => parsePrice(product.price);

export const categoryOf = (product: Product): string =>
  `${product.category.usertype.usertype} > ${product.category.category}`;

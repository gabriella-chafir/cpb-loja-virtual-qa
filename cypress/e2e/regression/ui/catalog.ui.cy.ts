import { ProductsService } from '../../../support/api/productsService';
import ProductDetailsPage from '../../../support/pages/ProductDetailsPage';
import ProductsPage from '../../../support/pages/ProductsPage';
import { productsListSchema } from '../../../support/schemas/apiSchemas';
import { categoryOf, pickProduct } from '../../../support/utils/catalog';
import { validateSchema } from '../../../support/utils/schemaValidator';
import { SEARCH_SCENARIOS } from './scenarios/search.scenarios';

// Frente 2: a API é o "gabarito" da tela. Nenhum valor esperado está escrito no teste.
describe('Regressão | Tela × API | Catálogo e busca', () => {
  const productsPage = new ProductsPage();
  const productPage = new ProductDetailsPage();

  it('CT-P03 a lista de produtos da tela deve ser igual à da API', () => {
    ProductsService.list().then(({ body }) => {
      const expected = body.products.map(({ id, name, price }) => ({ id, name, price }));

      productsPage
        .visit()
        .readCards()
        .then((cards) => {
          expect(cards, 'mesmos produtos, nomes e preços').to.deep.equal(expected);
        });
    });
  });

  it('CT-P04 o detalhe de um produto deve mostrar os mesmos dados da API', () => {
    pickProduct().then((product) => {
      productPage.visit(product.id);
      productPage.name.should('have.text', product.name);
      productPage.price.should('have.text', product.price);
      productPage.field('Brand').should('eq', product.brand);
      productPage.field('Category').should('eq', categoryOf(product));
    });
  });

  it('CT-P09 a contagem de produtos por marca na lateral deve ser igual à da API', () => {
    ProductsService.list().then(({ body }) => {
      const expected: Record<string, number> = {};
      body.products.forEach(({ brand }) => (expected[brand] = (expected[brand] ?? 0) + 1));

      productsPage
        .visit()
        .readBrandCounts()
        .then((shown) => {
          expect(shown, 'marcas e quantidades da lateral').to.deep.equal(expected);
        });
    });
  });

  it('CT-P11 a página de uma marca deve mostrar exatamente os produtos dessa marca na API', () => {
    pickProduct().then(({ brand }) => {
      ProductsService.list().then(({ body }) => {
        const expectedIds = body.products
          .filter((p) => p.brand === brand)
          .map((p) => p.id)
          .sort((a, b) => a - b);

        productsPage
          .visit()
          .openBrand(brand)
          .readCards()
          .then((cards) => {
            const shownIds = cards.map((c) => c.id).sort((a, b) => a - b);
            expect(shownIds, `produtos da marca ${brand}`).to.deep.equal(expectedIds);
          });
      });
    });
  });

  SEARCH_SCENARIOS.forEach(({ partition, term }) => {
    it(`CT-P05 busca por ${partition}: tela e API devem trazer os mesmos produtos`, () => {
      pickProduct().then((product) => {
        const searchTerm = term(product);

        ProductsService.search(searchTerm).then(({ body }) => {
          validateSchema(productsListSchema, body);
          const expectedIds = body.products.map((p) => p.id).sort((a, b) => a - b);

          productsPage
            .visit()
            .search(searchTerm)
            .readCards()
            .then((cards) => {
              const shownIds = cards.map((c) => c.id).sort((a, b) => a - b);
              expect(shownIds, `resultado da busca "${searchTerm}"`).to.deep.equal(expectedIds);
            });
        });
      });
    });
  });
});

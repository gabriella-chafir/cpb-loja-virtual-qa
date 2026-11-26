import { ProductsService } from '../../../support/api/productsService';
import { productsListSchema } from '../../../support/schemas/apiSchemas';
import { expectApiResult } from '../../../support/utils/apiAsserts';
import { pickProduct } from '../../../support/utils/catalog';
import { validateSchema } from '../../../support/utils/schemaValidator';

describe('Smoke | API | Catálogo', () => {
  it('CT-P01 deve listar os produtos respeitando o contrato', () => {
    ProductsService.list().then((response) => {
      expectApiResult(response, 200);
      validateSchema(productsListSchema, response.body);
      expect(response.body.products, 'catálogo não vazio').to.have.length.greaterThan(0);
    });
  });

  it('CT-P02 deve encontrar pela busca um produto que existe no catálogo, respeitando o contrato', () => {
    // Nada fixo: o termo vem de um produto que a própria API diz existir.
    pickProduct().then((product) => {
      ProductsService.search(product.name).then((response) => {
        expectApiResult(response, 200);
        validateSchema(productsListSchema, response.body);
        const ids = response.body.products.map((p) => p.id);
        expect(ids, `busca por "${product.name}" contém o produto ${product.id}`).to.include(
          product.id,
        );
      });
    });
  });
});

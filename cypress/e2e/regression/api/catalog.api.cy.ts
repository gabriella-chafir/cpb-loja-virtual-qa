import messages from '../../../fixtures/messages.json';
import { ProductsService } from '../../../support/api/productsService';
import { brandsListSchema } from '../../../support/schemas/apiSchemas';
import { expectApiResult } from '../../../support/utils/apiAsserts';
import { validateSchema } from '../../../support/utils/schemaValidator';

describe('Regressão | API | Catálogo', () => {
  it('CT-P07 busca sem o parâmetro search_product deve responder 400', () => {
    ProductsService.search().then((response) => {
      expectApiResult(response, 400, messages.searchParamMissing);
    });
  });

  it('CT-P08 lista de marcas deve respeitar o contrato e ser coerente com os produtos', () => {
    ProductsService.brands().then((brandsResponse) => {
      expectApiResult(brandsResponse, 200);
      validateSchema(brandsListSchema, brandsResponse.body);
      const brands = new Set(brandsResponse.body.brands.map((b) => b.brand));

      ProductsService.list().then(({ body }) => {
        const productBrands = new Set(body.products.map((p) => p.brand));
        expect([...brands].sort(), 'mesmas marcas nas duas listas').to.deep.eq(
          [...productBrands].sort(),
        );
      });
    });
  });
});

import { ProductsService } from '../../../support/api/productsService';
import { pickProduct } from '../../../support/utils/catalog';

// FALHA ESPERADA: descreve o comportamento correto e falha hoje (docs/05-observacoes.md, OBS-15).
describe('Falha esperada | API | Busca', { retries: 0 }, () => {
  it('[FALHA ESPERADA - CT-P06] espaços no começo e no fim não devem mudar o resultado', () => {
    pickProduct().then((product) => {
      // Última palavra do nome (ex.: "Top"), para ter vários resultados
      const term = product.name.split(' ').pop() as string;

      ProductsService.search(term).then(({ body: clean }) => {
        ProductsService.search(`  ${term}  `).then(({ body: padded }) => {
          const ids = (body: typeof clean) => body.products.map((p) => p.id).sort((a, b) => a - b);
          expect(ids(padded), `"  ${term}  " = "${term}"`).to.deep.equal(ids(clean)); // hoje: com espaços traz menos resultados ou nenhum
        });
      });
    });
  });
});

import { ProductsService } from '../../../support/api/productsService';
import { expectHttpStatusMatchesBody } from '../../../support/utils/apiAsserts';

/**
 * FALHAS ESPERADAS: estes testes descrevem o comportamento correto e FALHAM HOJE
 * por causa de um defeito já registrado. Ficam numa pasta separada para não
 * bloquear a pipeline, mas continuam rodando: quando o fornecedor corrigir,
 * eles passam e avisam que o defeito pode ser fechado.
 */
describe('Falha esperada | API | Status HTTP coerente com o corpo', { retries: 0 }, () => {
  it('[FALHA ESPERADA - CT-A08] método não suportado deve responder HTTP 405', () => {
    ProductsService.list('POST').then((response) => {
      expect(response.body.responseCode, 'a própria API diz 405 no corpo').to.eq(405);
      expectHttpStatusMatchesBody(response); // hoje vem HTTP 200
    });
  });
});

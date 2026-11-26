import { ProductsService } from '../../../support/api/productsService';

// FALHA ESPERADA: descreve o comportamento correto e falha hoje (docs/05-observacoes.md, OBS-21).
describe('Falha esperada | API | Tipo do conteúdo da resposta', { retries: 0 }, () => {
  it('[FALHA ESPERADA - CT-A13] resposta JSON deve informar Content-Type application/json', () => {
    ProductsService.list().then((response) => {
      expect(response.body, 'o corpo é JSON').to.be.an('object');
      expect(response.headers['content-type'], 'cabeçalho Content-Type').to.include(
        'application/json',
      ); // hoje vem text/html
    });
  });
});

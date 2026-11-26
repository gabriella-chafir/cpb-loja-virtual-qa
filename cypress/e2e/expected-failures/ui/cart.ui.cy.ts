import { CartService } from '../../../support/api/cartService';
import CartAsserts from '../../../support/asserts/CartAsserts';
import CartPage from '../../../support/pages/CartPage';
import ProductDetailsPage from '../../../support/pages/ProductDetailsPage';
import { nonExistentProductId, pickProduct } from '../../../support/utils/catalog';

// FALHAS ESPERADAS: descrevem o comportamento correto e falham hoje por defeito registrado
// em docs/05-observacoes.md. Quando o fornecedor corrigir, passam a passar.
describe('Falha esperada | Tela | Carrinho', { retries: 0 }, () => {
  const productPage = new ProductDetailsPage();
  const cartPage = new CartPage();
  const cartAsserts = new CartAsserts(cartPage);

  // Partição inválida da quantidade (premissa A1: inteiro, mínimo 1)
  [
    { id: 'CT-C04', quantity: 0 },
    { id: 'CT-C05', quantity: -1 },
  ].forEach(({ id, quantity }) => {
    it(`[FALHA ESPERADA - ${id}] quantidade ${quantity} não deve entrar no carrinho`, () => {
      pickProduct().then((product) => {
        productPage.visit(product.id).addToCart(quantity);
        cartPage.visit();
        cartAsserts.verifyNotInCart(product.id); // hoje entra, com total 0 ou negativo
      });
    });
  });

  // Partição inválida: não inteiro. O campo da tela é numérico, então o valor vai pelo
  // mesmo endpoint que o botão chama.
  ['1.5', 'abc'].forEach((quantity) => {
    it(`[FALHA ESPERADA - CT-C06] quantidade "${quantity}" deve ser recusada sem erro de servidor`, () => {
      pickProduct().then((product) => {
        CartService.addRaw(product.id, quantity).its('status').should('be.lessThan', 500); // hoje: 500
      });
    });
  });

  it('[FALHA ESPERADA - CT-C09] produto inexistente não deve travar o carrinho', () => {
    nonExistentProductId().then((ghostId) => {
      CartService.add(ghostId, 1);

      CartService.view().its('status').should('eq', 200); // hoje: 500
    });
  });

  it('[FALHA ESPERADA - CT-A10] página de erro não deve expor detalhes internos do servidor', () => {
    nonExistentProductId().then((ghostId) => {
      CartService.add(ghostId, 1); // provoca o erro do CT-C09

      CartService.view().then(({ body }) => {
        expect(String(body), 'modo depuração desligado').to.not.contain('DEBUG = True'); // hoje aparece
        expect(String(body), 'sem rastreio de código').to.not.contain('Traceback');
      });
    });
  });
});

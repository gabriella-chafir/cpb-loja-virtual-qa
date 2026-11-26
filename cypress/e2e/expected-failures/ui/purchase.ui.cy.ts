import CartPage from '../../../support/pages/CartPage';
import CheckoutPage from '../../../support/pages/CheckoutPage';
import LoginPage from '../../../support/pages/LoginPage';
import ProductDetailsPage from '../../../support/pages/ProductDetailsPage';
import { pickProducts, priceOf } from '../../../support/utils/catalog';

// FALHAS ESPERADAS: descrevem o comportamento correto e falham hoje por defeito registrado
// em docs/05-observacoes.md. Quando o fornecedor corrigir, passam a passar.
describe('Falha esperada | Tela | Compra', { retries: 0 }, () => {
  const checkoutPage = new CheckoutPage();
  const cartPage = new CartPage();
  const loginPage = new LoginPage();
  const productPage = new ProductDetailsPage();

  it('[FALHA ESPERADA - CT-E03] checkout sem login e com carrinho vazio não deve permitir fechar pedido', () => {
    checkoutPage.visit();
    // Regra 4 da tabela de decisão: deveria pedir login ou avisar carrinho vazio.
    checkoutPage.placeOrderLink.should('not.exist'); // hoje o botão "Place Order" aparece
  });

  // Regra 2 da tabela de decisão do checkout: logado, mas com o carrinho vazio.
  it('[FALHA ESPERADA - CT-E11] cliente logado com carrinho vazio não deve conseguir fechar pedido', () => {
    cy.createAccountViaApi().then((account) => {
      loginPage.visit().login(account);
      loginPage.loggedInAs.should('contain.text', account.name);

      checkoutPage.visit();
      checkoutPage.placeOrderLink.should('not.exist'); // hoje o botão "Place Order" aparece
    });
  });

  // Risco R4.4: o carrinho aceita quantidade negativa (OBS-03) e esse item chega ao pedido.
  // O total é conferido primeiro, para a falha mostrar quanto o valor a pagar foi reduzido.
  it('[FALHA ESPERADA - CT-E10] item com quantidade negativa não deve reduzir o total nem entrar no pedido', () => {
    cy.createAccountViaApi().then((account) => {
      loginPage.visit().login(account);
      loginPage.loggedInAs.should('contain.text', account.name);

      pickProducts(2).then(([valid, negative]) => {
        productPage.visit(valid.id).addToCart(2);
        productPage.visit(negative.id).addToCart(-1);
        cartPage.visit().proceedToCheckout();

        checkoutPage.readTotalAmount().then((total) => {
          expect(total, `total a pagar (só ${valid.name} × 2)`).to.eq(priceOf(valid) * 2); // hoje vem reduzido
        });
        checkoutPage.readItems().then((rows) => {
          expect(
            rows.map((r) => r.id),
            `produto #${negative.id} com quantidade -1 no pedido`,
          ).to.not.include(negative.id); // hoje entra no pedido
        });
      });
    });
  });
});

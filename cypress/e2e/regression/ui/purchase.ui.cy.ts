import payment from '../../../fixtures/payment.json';
import { CartService } from '../../../support/api/cartService';
import { startPurchase } from '../../../support/flows/purchaseFlow';
import CartPage from '../../../support/pages/CartPage';
import CheckoutPage from '../../../support/pages/CheckoutPage';
import { pickProduct } from '../../../support/utils/catalog';

describe('Regressão | Tela | Compra', () => {
  const checkoutPage = new CheckoutPage();
  const cartPage = new CartPage();

  // No fluxo normal a fatura sai correta. O defeito está em gerar a fatura pelo valor da URL
  // (OBS-02, teste CT-E08 em expected-failures). Este teste vigia o fluxo normal.
  it('CT-E02 a fatura deve trazer o mesmo total do checkout', () => {
    startPurchase().then(({ expectedTotal }) => {
      checkoutPage.readTotalAmount().should('eq', expectedTotal);
      checkoutPage.placeOrder().pay(payment);
      checkoutPage.orderPlaced.should('be.visible');

      checkoutPage.readInvoice().then((invoice) => {
        expect(invoice, 'total da fatura').to.contain(
          `Your total purchase amount is ${expectedTotal}`,
        );
      });
    });
  });

  // Regra 3 da tabela de decisão do checkout: visitante com itens deve ser levado ao login.
  it('CT-E09 visitante com itens no carrinho deve receber pedido de login ao tentar finalizar', () => {
    pickProduct().then((product) => {
      CartService.add(product.id, 1);

      cartPage.visit().proceedToCheckout();
      cartPage.checkoutModal
        .should('be.visible')
        .and('contain.text', 'Register / Login account to proceed on checkout');
      checkoutPage.placeOrderLink.should('not.exist');
    });
  });
});

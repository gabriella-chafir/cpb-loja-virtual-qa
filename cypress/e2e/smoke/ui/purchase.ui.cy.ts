import payment from '../../../fixtures/payment.json';
import CartAsserts from '../../../support/asserts/CartAsserts';
import { startPurchase } from '../../../support/flows/purchaseFlow';
import CartPage from '../../../support/pages/CartPage';
import CheckoutPage from '../../../support/pages/CheckoutPage';
import { priceOf } from '../../../support/utils/catalog';

describe('Smoke | Tela + API | Compra de ponta a ponta', () => {
  const checkoutPage = new CheckoutPage();
  const cartPage = new CartPage();
  const cartAsserts = new CartAsserts(cartPage);

  it('CT-E01 cria a conta pela API, entra pela tela, compra 2 produtos e confere o resultado', () => {
    startPurchase().then(({ account, items, expectedTotal }) => {
      const expectRegisteredAddress = (address: Cypress.Chainable<JQuery<HTMLElement>>) =>
        address
          .should('contain.text', account.address1)
          .and('contain.text', account.city)
          .and('contain.text', account.country)
          .and('contain.text', account.mobile_number);
      expectRegisteredAddress(checkoutPage.deliveryAddress);
      expectRegisteredAddress(checkoutPage.billingAddress);

      const expectedItems = items.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        price: priceOf(product),
        quantity,
        total: priceOf(product) * quantity,
      }));
      checkoutPage.readItems().then((rows) => {
        const byId = (a: { id: number }, b: { id: number }) => a.id - b.id;
        expect([...rows].sort(byId), 'itens do pedido iguais aos da API').to.deep.equal(
          [...expectedItems].sort(byId),
        );
      });
      checkoutPage.readTotalAmount().should('eq', expectedTotal);

      checkoutPage.placeOrder().pay(payment);
      checkoutPage.orderPlaced.should('be.visible').and('contain.text', 'Order Placed!');

      cartPage.visit();
      cartAsserts.verifyEmpty();
    });
  });
});

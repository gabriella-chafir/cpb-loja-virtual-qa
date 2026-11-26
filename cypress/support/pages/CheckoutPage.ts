import { InvoiceService } from '../api/invoiceService';
import RoutesConfig from '../config/routes';
import Selectors from '../config/selectors';
import type { CartRow, PaymentCard } from '../types';
import { parseCartRows } from '../utils/cartRows';
import { parsePrice } from '../utils/price';

const { checkout, payment } = Selectors;

class CheckoutPage {
  visit(): this {
    cy.visit(RoutesConfig.pages.checkout, { retryOnStatusCodeFailure: true });
    return this;
  }

  get deliveryAddress() {
    return cy.get(checkout.deliveryAddress);
  }

  get billingAddress() {
    return cy.get(checkout.billingAddress);
  }

  get itemRows() {
    return cy.get(checkout.itemRow);
  }

  /** Itens do pedido (nome, preço, quantidade, total da linha), já convertidos para números. */
  readItems(): Cypress.Chainable<CartRow[]> {
    return cy.get(checkout.body).then(parseCartRows);
  }

  get placeOrderLink() {
    return cy.get(checkout.placeOrder);
  }

  readTotalAmount(): Cypress.Chainable<number> {
    return cy.get(checkout.totalAmount).invoke('text').then(parsePrice);
  }

  placeOrder(): this {
    cy.get(checkout.placeOrder).click();
    cy.url().should('include', RoutesConfig.pages.payment);
    return this;
  }

  pay(card: PaymentCard): this {
    cy.get(payment.nameOnCard).type(card.nameOnCard);
    cy.get(payment.cardNumber).type(card.number, { log: false });
    cy.get(payment.cvc).type(card.cvc, { log: false });
    cy.get(payment.expiryMonth).type(card.expiryMonth);
    cy.get(payment.expiryYear).type(card.expiryYear);
    cy.get(payment.payButton).click();
    return this;
  }

  get orderPlaced() {
    return cy.get(payment.orderPlaced);
  }

  /** Lê o texto da fatura pelo link "Download Invoice", sem abrir janela de download. */
  readInvoice(): Cypress.Chainable<string> {
    return cy
      .get(payment.downloadInvoice)
      .invoke('attr', 'href')
      .then((href) => InvoiceService.download(String(href)).its('body'));
  }
}

export default CheckoutPage;

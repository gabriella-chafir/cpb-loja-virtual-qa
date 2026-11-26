import CheckoutPage from '../../../support/pages/CheckoutPage';

// FALHA ESPERADA: descreve o comportamento correto e falha hoje por defeito registrado
// em docs/05-observacoes.md. Quando o fornecedor corrigir, passa a passar.
describe('Falha esperada | Tela | Compra', { retries: 0 }, () => {
  const checkoutPage = new CheckoutPage();

  it('[FALHA ESPERADA - CT-E03] checkout sem login e com carrinho vazio não deve permitir fechar pedido', () => {
    checkoutPage.visit();
    // Regra 4 da tabela de decisão: deveria pedir login ou avisar carrinho vazio.
    checkoutPage.placeOrderLink.should('not.exist'); // hoje o botão "Place Order" aparece
  });
});

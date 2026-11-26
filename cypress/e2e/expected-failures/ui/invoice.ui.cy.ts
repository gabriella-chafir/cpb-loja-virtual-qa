import { InvoiceService } from '../../../support/api/invoiceService';

// FALHA ESPERADA: descreve o comportamento correto e falha hoje por defeito registrado
// em docs/05-observacoes.md (OBS-02). Quando o fornecedor corrigir, passa a passar.
describe('Falha esperada | Tela | Fatura', { retries: 0 }, () => {
  it('[FALHA ESPERADA - CT-E08] não deve gerar fatura com valor escolhido no endereço, sem pedido e sem login', () => {
    // Valor qualquer, que não corresponde a nenhum pedido desta sessão (não há login nem compra)
    const anyAmount = Date.now() % 100000;

    InvoiceService.downloadForAmount(anyAmount).then(({ body }) => {
      expect(String(body), 'fatura não deve ser emitida para um valor inventado').to.not.contain(
        `Your total purchase amount is ${anyAmount}`,
      ); // hoje a fatura é gerada com o valor do endereço
    });
  });
});

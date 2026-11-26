import RoutesConfig from '../config/routes';

/** Fatura ("Download Invoice"): devolve o texto do arquivo, sem abrir janela de download. */
export class InvoiceService {
  /** Pelo caminho do link "Download Invoice" da tela. Tenta de novo se o site responder 5xx. */
  static download(path: string) {
    return cy.request<string>({ url: path, retryOnStatusCodeFailure: true });
  }

  /** Montando o endereço com um valor qualquer (usado no teste do defeito OBS-02). */
  static downloadForAmount(amount: number | string) {
    return InvoiceService.download(RoutesConfig.web.invoice(amount));
  }
}

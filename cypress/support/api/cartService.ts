import RoutesConfig from '../config/routes';

/**
 * Endpoints internos do carrinho (os mesmos que a tela chama).
 * O cookie da sessão é compartilhado com o navegador do teste, então o carrinho aparece na tela.
 */
export class CartService {
  /**
   * Atalho de preparação: mesmo endpoint do botão "Add to cart".
   * Usado quando o teste NÃO é sobre adicionar (ex.: remover item), para ganhar tempo e estabilidade.
   * Tenta de novo se o site responder 5xx; se continuar falhando, a preparação falha com erro claro.
   */
  static add(productId: number, quantity: number | string = 1) {
    return cy.request({
      url: RoutesConfig.web.addToCart(productId, quantity),
      retryOnStatusCodeFailure: true,
    });
  }

  /** Mesmo endpoint, mas devolve a resposta como vier (inclusive erro 500), para os testes de defeito. */
  static addRaw(productId: number, quantity: number | string) {
    return cy.request({
      url: RoutesConfig.web.addToCart(productId, quantity),
      failOnStatusCode: false,
    });
  }

  /** Página do carrinho como requisição, para conferir status e conteúdo de erro. */
  static view() {
    return cy.request({ url: RoutesConfig.pages.cart, failOnStatusCode: false });
  }
}

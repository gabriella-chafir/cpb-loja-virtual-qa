import { CartService } from '../../../support/api/cartService';
import CartAsserts from '../../../support/asserts/CartAsserts';
import CartPage from '../../../support/pages/CartPage';
import ProductDetailsPage from '../../../support/pages/ProductDetailsPage';
import ProductsPage from '../../../support/pages/ProductsPage';
import { pickProduct, pickProducts } from '../../../support/utils/catalog';

describe('Regressão | Tela | Carrinho de visitante', () => {
  const productPage = new ProductDetailsPage();
  const productsPage = new ProductsPage();
  const cartPage = new CartPage();
  const cartAsserts = new CartAsserts(cartPage);

  it('CT-C13 adicionar pela lista de produtos deve mostrar o item igual ao da API', () => {
    pickProduct().then((product) => {
      productsPage.visit().addToCartFromList(product.id);
      cartPage.visit();
      cartAsserts.verifyItemCount(1).verifyItem(product, 1);
    });
  });

  // CT-C02: partição válida da quantidade, incluindo o limite inferior (1). Data-driven.
  [1, 2, 10].forEach((quantity) => {
    it(`CT-C02 quantidade válida ${quantity}: total deve ser preço × quantidade`, () => {
      pickProduct().then((product) => {
        productPage.visit(product.id).addToCart(quantity);
        cartPage.visit();
        cartAsserts.verifyItem(product, quantity);
      });
    });
  });

  it('CT-C03 adicionar o mesmo produto duas vezes deve somar na mesma linha', () => {
    pickProduct().then((product) => {
      productPage.visit(product.id).addToCart(3);
      productPage.visit(product.id).addToCart(2);
      cartPage.visit();
      cartAsserts.verifyItemCount(1).verifyItem(product, 5);
    });
  });

  it('CT-C07 remover um de dois itens deve manter o outro', () => {
    pickProducts(2).then(([keep, remove]) => {
      CartService.add(keep.id, 1);
      CartService.add(remove.id, 1);

      cartPage.visit().removeItem(remove.id);
      cartAsserts.verifyItemCount(1).verifyItem(keep, 1).verifyNotInCart(remove.id);
    });
  });

  it('CT-C08 remover o último item deve mostrar o carrinho vazio', () => {
    pickProduct().then((product) => {
      CartService.add(product.id, 1);

      cartPage.visit().removeItem(product.id);
      cartAsserts.verifyEmpty();
    });
  });

  it('CT-C10 itens devem continuar no carrinho após recarregar a página', () => {
    pickProduct().then((product) => {
      CartService.add(product.id, 2);

      cartPage.visit();
      cartAsserts.verifyItem(product, 2);
      cy.reload();
      cartAsserts.verifyItem(product, 2);
    });
  });
});

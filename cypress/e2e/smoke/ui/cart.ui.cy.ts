import CartAsserts from '../../../support/asserts/CartAsserts';
import CartPage from '../../../support/pages/CartPage';
import ProductDetailsPage from '../../../support/pages/ProductDetailsPage';
import { pickProduct } from '../../../support/utils/catalog';

describe('Smoke | Tela | Carrinho de visitante', () => {
  const productPage = new ProductDetailsPage();
  const cartPage = new CartPage();
  const cartAsserts = new CartAsserts(cartPage);

  it('CT-C01 deve adicionar um produto e mostrar nome, preço e total iguais aos da API', () => {
    pickProduct().then((product) => {
      productPage.visit(product.id).addToCart(1);
      cartPage.visit();
      cartAsserts.verifyItemCount(1).verifyItem(product, 1);
    });
  });
});

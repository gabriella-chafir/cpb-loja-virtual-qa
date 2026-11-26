import type CartPage from '../pages/CartPage';
import type { Product } from '../types';
import { priceOf } from '../utils/catalog';

class CartAsserts {
  constructor(private cartPage: CartPage) {}

  verifyItem(product: Product, quantity: number): this {
    this.cartPage.readRows().then((rows) => {
      const row = rows.find((r) => r.id === product.id);
      expect(row, `produto #${product.id} no carrinho`).to.not.equal(undefined);
      expect(row).to.deep.include({
        name: product.name,
        price: priceOf(product),
        quantity,
        total: priceOf(product) * quantity,
      });
    });
    return this;
  }

  verifyItemCount(count: number): this {
    this.cartPage.readRows().should('have.length', count);
    return this;
  }

  verifyNotInCart(productId: number): this {
    this.cartPage.readRows().then((rows) => {
      expect(
        rows.map((r) => r.id),
        `produto #${productId} não deve estar no carrinho`,
      ).to.not.include(productId);
    });
    return this;
  }

  verifyEmpty(): this {
    this.verifyItemCount(0);
    this.cartPage.emptyMessage.should('be.visible').and('contain.text', 'Cart is empty!');
    return this;
  }
}

export default CartAsserts;

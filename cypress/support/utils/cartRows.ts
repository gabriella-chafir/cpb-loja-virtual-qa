import Selectors from '../config/selectors';
import type { CartRow } from '../types';
import { parsePrice } from './price';

const { cart } = Selectors;

/** Converte as linhas de produto de uma tabela (carrinho ou checkout) em objetos com números. */
export const parseCartRows = ($body: JQuery<HTMLElement>): CartRow[] =>
  $body
    .find(cart.row)
    .toArray()
    .map((row) => ({
      id: Number(row.id.replace('product-', '')),
      name: row.querySelector(cart.name)?.textContent?.trim() ?? '',
      price: parsePrice(row.querySelector(cart.price)?.textContent ?? ''),
      quantity: Number(row.querySelector(cart.quantity)?.textContent?.trim()),
      total: parsePrice(row.querySelector(cart.total)?.textContent ?? ''),
    }));

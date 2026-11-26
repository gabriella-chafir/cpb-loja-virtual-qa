import RoutesConfig from '../config/routes';
import type { ApiBody, BrandsBody, ProductsBody } from '../types';
import { request } from './httpClient';

const { productsList, brandsList, searchProduct } = RoutesConfig.api;

export class ProductsService {
  static list(method: string = 'GET') {
    return request<ProductsBody>({ method, url: productsList });
  }

  static brands(method: string = 'GET') {
    return request<BrandsBody>({ method, url: brandsList });
  }

  /** Sem argumento, envia a busca SEM o parâmetro search_product (cenário negativo). */
  static search(term?: string) {
    return request<ProductsBody & ApiBody>({
      method: 'POST',
      url: searchProduct,
      form: true,
      body: term === undefined ? {} : { search_product: term },
    });
  }
}

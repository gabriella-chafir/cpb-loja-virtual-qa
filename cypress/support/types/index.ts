/** Corpo padrão da API: o código "real" vem em responseCode, não no status HTTP. */
export interface ApiBody {
  responseCode: number;
  message?: string;
}

export interface Category {
  usertype: { usertype: string };
  category: string;
}

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: Category;
}

export interface ProductsBody extends ApiBody {
  products: Product[];
}

export interface Brand {
  id: number;
  brand: string;
}

export interface BrandsBody extends ApiBody {
  brands: Brand[];
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Account extends Credentials {
  name: string;
  title: 'Mr' | 'Mrs';
  birth_date: string;
  birth_month: string;
  birth_year: string;
  firstname: string;
  lastname: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  zipcode: string;
  state: string;
  city: string;
  mobile_number: string;
}

/** Como a API devolve o usuário em getUserDetailByEmail (nomes de campo diferentes do cadastro). */
export interface UserDetail {
  id: number;
  name: string;
  email: string;
  title: string;
  birth_day: string;
  birth_month: string;
  birth_year: string;
  first_name: string;
  last_name: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
}

export interface UserDetailBody extends ApiBody {
  user: UserDetail;
}

export interface CartRow {
  id: number;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

/** Produto como aparece na listagem/busca da tela. */
export interface ProductCard {
  id: number;
  name: string;
  price: string;
}

export interface PaymentCard {
  nameOnCard: string;
  number: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

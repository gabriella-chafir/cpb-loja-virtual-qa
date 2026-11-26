export const RoutesConfig = {
  api: {
    productsList: '/productsList',
    brandsList: '/brandsList',
    searchProduct: '/searchProduct',
    verifyLogin: '/verifyLogin',
    createAccount: '/createAccount',
    deleteAccount: '/deleteAccount',
    updateAccount: '/updateAccount',
    getUserDetailByEmail: '/getUserDetailByEmail',
  },
  pages: {
    products: '/products',
    productDetails: (id: number) => `/product_details/${id}`,
    cart: '/view_cart',
    login: '/login',
    checkout: '/checkout',
    payment: '/payment',
  },
  // Endpoints internos que a própria tela chama (não fazem parte da API pública).
  web: {
    addToCart: (id: number, quantity: number | string) => `/add_to_cart/${id}?quantity=${quantity}`,
    invoice: (amount: number | string) => `/download_invoice/${amount}`,
  },
  intercepts: {
    addToCart: '/add_to_cart/*',
    deleteFromCart: '/delete_cart/*',
  },
} as const;

export default RoutesConfig;

// Seletores centralizados: se a tela mudar, ajusta-se aqui e não em cada teste.
// Preferência por data-qa e id; classes só onde o site não oferece nada melhor.
export const Selectors = {
  header: {
    loggedInAs: 'a:contains("Logged in as")',
  },
  products: {
    list: '.features_items',
    title: '.features_items h2.title',
    card: '.productinfo', // relativo a .features_items
    cardAddToCart: '[data-product-id]',
    searchInput: '#search_product',
    searchButton: '#submit_search',
    brandLink: '.brands-name li a',
    brandCount: 'span', // relativo ao link da marca: "(6)"
  },
  productDetails: {
    info: '.product-information',
    name: '.product-information h2',
    price: '.product-information > span > span',
    quantity: '#quantity',
    addToCart: 'button.cart',
  },
  cart: {
    table: '#cart_info_table',
    body: '#cart_info_table tbody',
    row: 'tr[id^="product-"]', // relativo ao tbody do carrinho
    rowById: (id: number) => `#product-${id}`,
    checkoutModal: '#checkoutModal',
    name: '.cart_description h4 a',
    price: '.cart_price p',
    quantity: '.cart_quantity button',
    total: '.cart_total_price',
    delete: '.cart_quantity_delete',
    empty: '#empty_cart',
    proceedToCheckout: 'a.check_out',
  },
  login: {
    email: '[data-qa="login-email"]',
    password: '[data-qa="login-password"]',
    submit: '[data-qa="login-button"]',
    error: 'form[action="/login"] p',
  },
  checkout: {
    deliveryAddress: '#address_delivery',
    billingAddress: '#address_invoice',
    body: '#cart_info tbody',
    itemRow: '#cart_info tbody tr[id^="product-"]',
    totalAmount: '#cart_info tbody tr:last-child .cart_total_price',
    placeOrder: 'a[href="/payment"]',
  },
  payment: {
    nameOnCard: '[data-qa="name-on-card"]',
    cardNumber: '[data-qa="card-number"]',
    cvc: '[data-qa="cvc"]',
    expiryMonth: '[data-qa="expiry-month"]',
    expiryYear: '[data-qa="expiry-year"]',
    payButton: '[data-qa="pay-button"]',
    orderPlaced: '[data-qa="order-placed"]',
    downloadInvoice: 'a[href^="/download_invoice/"]',
  },
} as const;

export default Selectors;

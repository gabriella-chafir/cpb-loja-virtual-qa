// Contratos das respostas, validados com Ajv. Escritos a partir das respostas reais observadas
// em 26/11/2026 (ver docs/). additionalProperties: false faz o teste acusar campo novo/inesperado.

export const apiMessageSchema = {
  type: 'object',
  required: ['responseCode', 'message'],
  properties: {
    responseCode: { type: 'integer' },
    message: { type: 'string' },
  },
  additionalProperties: false,
} as const;

export const productSchema = {
  type: 'object',
  required: ['id', 'name', 'price', 'brand', 'category'],
  properties: {
    id: { type: 'integer' },
    name: { type: 'string', minLength: 1 },
    price: { type: 'string', pattern: '^Rs\\. \\d+$' },
    brand: { type: 'string', minLength: 1 },
    category: {
      type: 'object',
      required: ['usertype', 'category'],
      properties: {
        usertype: {
          type: 'object',
          required: ['usertype'],
          properties: { usertype: { type: 'string' } },
        },
        category: { type: 'string' },
      },
    },
  },
  additionalProperties: false,
} as const;

export const productsListSchema = {
  type: 'object',
  required: ['responseCode', 'products'],
  properties: {
    responseCode: { const: 200 },
    products: { type: 'array', items: productSchema },
  },
  additionalProperties: false,
} as const;

export const brandsListSchema = {
  type: 'object',
  required: ['responseCode', 'brands'],
  properties: {
    responseCode: { const: 200 },
    brands: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'brand'],
        properties: { id: { type: 'integer' }, brand: { type: 'string', minLength: 1 } },
        additionalProperties: false,
      },
    },
  },
  additionalProperties: false,
} as const;

export const userDetailSchema = {
  type: 'object',
  required: ['responseCode', 'user'],
  properties: {
    responseCode: { const: 200 },
    user: {
      type: 'object',
      required: ['id', 'name', 'email', 'first_name', 'last_name'],
      properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        email: { type: 'string' },
        title: { type: 'string' },
        birth_day: { type: 'string' },
        birth_month: { type: 'string' },
        birth_year: { type: 'string' },
        first_name: { type: 'string' },
        last_name: { type: 'string' },
        company: { type: 'string' },
        address1: { type: 'string' },
        address2: { type: 'string' },
        country: { type: 'string' },
        state: { type: 'string' },
        city: { type: 'string' },
        zipcode: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  additionalProperties: false,
} as const;

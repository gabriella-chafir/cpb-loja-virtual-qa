import messages from '../../../fixtures/messages.json';
import { request } from '../../../support/api/httpClient';
import RoutesConfig from '../../../support/config/routes';
import type { ApiBody } from '../../../support/types';
import { expectApiResult } from '../../../support/utils/apiAsserts';

const { productsList, brandsList, verifyLogin } = RoutesConfig.api;

// Aqui conferimos o corpo; a coerência do status HTTP está em expected-failures (CT-A08).
const NOT_ALLOWED = [
  { method: 'POST', url: productsList },
  { method: 'PUT', url: brandsList },
  { method: 'DELETE', url: verifyLogin },
];

describe('Regressão | API | Métodos não suportados', () => {
  NOT_ALLOWED.forEach(({ method, url }) => {
    it(`CT-A07 ${method} ${url} deve ser recusado com 405`, () => {
      request<ApiBody>({ method, url }).then((response) => {
        expectApiResult(response, 405, messages.methodNotSupported);
      });
    });
  });
});

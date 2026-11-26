import { apiMessageSchema } from '../schemas/apiSchemas';
import type { ApiBody } from '../types';
import { validateSchema } from './schemaValidator';

/**
 * Confere o resultado "de negócio" que a API devolve no corpo (responseCode + message).
 * Usado em quase todos os testes de API, porque o status HTTP dessa API não é confiável.
 * Quando há mensagem esperada, valida também o contrato da resposta de mensagem
 * ({ responseCode, message } e nada mais), em sucesso e em erro.
 */
export const expectApiResult = (
  response: Cypress.Response<ApiBody>,
  responseCode: number,
  message?: string,
): void => {
  expect(response.body, 'corpo da resposta é JSON').to.be.an('object');
  expect(response.body.responseCode, 'responseCode no corpo').to.eq(responseCode);
  if (message !== undefined) {
    expect(response.body.message, 'mensagem no corpo').to.eq(message);
    validateSchema(apiMessageSchema, response.body);
  }
};

/**
 * Regra que adotamos como premissa (ver docs): o status HTTP deve ser igual ao responseCode.
 * Hoje a API responde HTTP 200 até nos erros, então os testes que usam esta checagem
 * são marcados como FALHA ESPERADA.
 */
export const expectHttpStatusMatchesBody = (response: Cypress.Response<ApiBody>): void => {
  expect(response.status, 'status HTTP igual ao responseCode do corpo').to.eq(
    response.body.responseCode,
  );
};

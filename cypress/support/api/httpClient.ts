import EnvironmentConfig from '../config/environment.config';
import { recordApiCall } from './apiEvidence';

type ApiRequestOptions = Omit<Partial<Cypress.RequestOptions>, 'url'> & { url: string };

// O site às vezes responde com uma página HTML de sobrecarga em vez do JSON.
const OVERLOAD_PAGE = /under heavy load/i;
const MAX_ATTEMPTS = 3;

/**
 * A API devolve JSON com Content-Type text/html, então o Cypress entrega o corpo como texto.
 * Aqui convertemos para objeto; se não for JSON, mantemos o texto para a evidência mostrar o que veio.
 */
const parseBody = (body: unknown): unknown => {
  if (typeof body !== 'string') return body;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
};

const send = <T>(
  options: Partial<Cypress.RequestOptions> & { url: string },
  attempt: number,
): Cypress.Chainable<Cypress.Response<T>> =>
  cy.request({ failOnStatusCode: false, ...options }).then((response) => {
    const overloaded = typeof response.body === 'string' && OVERLOAD_PAGE.test(response.body);
    if (overloaded && attempt < MAX_ATTEMPTS) {
      cy.log(`Site sobrecarregado, nova tentativa (${attempt + 1}/${MAX_ATTEMPTS})`);
      return send<T>(options, attempt + 1);
    }

    const parsed = { ...response, body: parseBody(response.body) } as Cypress.Response<T>;
    recordApiCall({
      method: options.method ?? 'GET',
      url: options.url,
      requestBody: options.body ?? options.qs,
      status: parsed.status,
      responseBody: parsed.body,
    });
    return cy.wrap(parsed, { log: false });
  });

export const request = <T>({ url, ...options }: ApiRequestOptions) =>
  send<T>({ ...options, url: `${EnvironmentConfig.getApiUrl()}${url}` }, 1);

import { apiCalls, clearApiCalls } from '../api/apiEvidence';

// Domínios de anúncio do site. Bloquear evita pop-ups que cobrem botões e deixam o teste instável,
// sem precisar de espera fixa.
const AD_HOSTS = [
  '**googlesyndication.com/**',
  '**doubleclick.net/**',
  '**googleadservices.com/**',
  '**adservice.google.com/**',
  '**fundingchoicesmessages.google.com/**',
];

beforeEach(() => {
  clearApiCalls();
  AD_HOSTS.forEach((host) => cy.intercept(host, { statusCode: 204, body: '' }));
});

afterEach(function (this: Mocha.Context) {
  if (apiCalls().length > 0) {
    cy.addTestContext({ title: 'API: requisições e respostas', value: [...apiCalls()] });
  }
  // Limpeza: roda mesmo quando o teste falhou.
  cy.cleanupTrackedAccounts();

  // No modo "Run all specs" o Cypress.spec é "__all"; o arquivo real vem do próprio teste.
  const test = this.currentTest as
    (Mocha.Test & { invocationDetails?: { relativeFile?: string } }) | undefined;
  const file = test?.invocationDetails?.relativeFile ?? Cypress.spec.relative;
  const status = test?.state === 'passed' ? 'PASSOU' : 'FALHOU';
  const error = test?.err?.message
    ? ` | ${test.err.message.replace(/\s+/g, ' ').slice(0, 400)}`
    : '';
  cy.task(
    'logResult',
    `${new Date().toISOString()} | ${status} | ${file} | ${test?.title}${error}`,
    { log: false },
  );
});

export {};

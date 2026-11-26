import { defineConfig } from 'cypress';

export default defineConfig({
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    charts: true,
    reportPageTitle: 'Loja Virtual - Relatório de Testes',
    // A pipeline roda os testes normais e as falhas esperadas em execuções separadas;
    // cada uma grava o relatório numa pasta própria (REPORT_DIR) para o dashboard juntar.
    reportDir: process.env.REPORT_DIR || 'cypress/reports/html',
    embeddedScreenshots: true,
    inlineAssets: true,
    saveAllAttempts: false,
    saveJson: true,
    code: false,
  },
  e2e: {
    baseUrl: 'https://automationexercise.com',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    experimentalRunAllSpecs: true,
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    defaultCommandTimeout: 10000,
    // Ambiente público e compartilhado: 1 nova tentativa no modo headless absorve instabilidade
    // de rede sem esconder defeito (o relatório mostra quando houve nova tentativa).
    retries: {
      runMode: 1,
      openMode: 0,
    },
    setupNodeEvents(on, config) {
      require('cypress-mochawesome-reporter/plugin')(on);

      // Resumo simples de cada teste em cypress/results/resultados.txt.
      // Funciona também no modo visual (cypress open), onde o relatório HTML não é gerado.
      on('task', {
        logResult(line: string) {
          const fs = require('fs');
          fs.mkdirSync('cypress/results', { recursive: true });
          fs.appendFileSync('cypress/results/resultados.txt', `${line}\n`);
          return null;
        },
      });
      return config;
    },
  },
});

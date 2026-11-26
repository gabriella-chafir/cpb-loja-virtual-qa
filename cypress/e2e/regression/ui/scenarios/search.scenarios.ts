import type { Product } from '../../../../support/types';

/**
 * Partições de equivalência do termo de busca (docs/02-cenarios.md, CT-P05).
 * O termo é derivado de um produto sorteado da API; o resultado esperado também vem da API.
 */
export type SearchScenario = {
  partition: string;
  term: (product: Product) => string;
};

export const SEARCH_SCENARIOS: SearchScenario[] = [
  { partition: 'nome completo', term: (p) => p.name },
  { partition: 'parte do nome', term: (p) => p.name.split(' ')[0] },
  { partition: 'nome em maiúsculas', term: (p) => p.name.toUpperCase() },
  { partition: 'termo sem resultado', term: () => `qa_inexistente_${Date.now()}` },
];

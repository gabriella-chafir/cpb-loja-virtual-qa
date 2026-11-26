/**
 * Monta os dados do dashboard (dashboard/data/results.js) a partir de:
 *  1. relatórios do Mochawesome (pipeline: cypress/reports/main e cypress/reports/expected), com evidências de API;
 *  2. ou, se não houver relatório, cypress/results/resultados.txt (execução local pelo modo visual).
 * Também lê docs/02-cenarios.md (descrição e tipo de cada CT) e docs/05-observacoes.md (bugs e severidade).
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const rel = (...p) => path.join(ROOT, ...p);
const EVIDENCE_TITLE = 'API: requisições e respostas';
const REPORT_DIRS = ['cypress/reports/main', 'cypress/reports/expected', 'cypress/reports/html'];
const LOCAL_RESULTS = 'cypress/results/resultados.txt';
const CT_RE = /CT-[A-Z]\d+/g;

const read = (file) => (fs.existsSync(rel(file)) ? fs.readFileSync(rel(file), 'utf8') : '');
const ctOf = (text) => (String(text).match(CT_RE) || [])[0] || null;
const normFile = (f) => String(f).replace(/\\/g, '/').replace(/^.*?(cypress\/e2e\/)/, '$1');

// ---------- Documentação ----------
function parseScenarios() {
  const scenarios = {};
  read('docs/02-cenarios.md')
    .split('\n')
    .filter((l) => /^\| CT-[A-Z]\d+ \|/.test(l))
    .forEach((line) => {
      const [id, scenario, expected, risk, execution] = line.split('|').slice(1, -1).map((c) => c.trim());
      scenarios[id] = { id, scenario, expected, risk, execution: execution.replace(/\*\*/g, '') };
    });
  return scenarios;
}

function parseObservations() {
  const text = read('docs/05-observacoes.md');
  const obs = [];
  const blocks = text.split(/^### /m).slice(1);
  blocks.forEach((block) => {
    const head = block.match(/^(OBS-\d+): (.+)$/m);
    if (!head) return;
    const field = (name) => (block.match(new RegExp(`^\\| ${name} \\| (.+?) \\|$`, 'm')) || [])[1] || '';
    obs.push({
      id: head[1],
      title: head[2].trim(),
      type: field('Tipo'),
      severity: field('Severidade'),
      tests: [...new Set(field('Evidência').match(CT_RE) || [])],
    });
  });
  text
    .split('\n')
    .filter((l) => /^\| OBS-\d+ \|/.test(l))
    .forEach((line) => {
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (obs.some((o) => o.id === cells[0])) return;
      obs.push({
        id: cells[0],
        type: cells[1],
        title: cells[2],
        severity: 'Baixa',
        tests: [...new Set(cells[cells.length - 1].match(CT_RE) || [])],
      });
    });
  return obs.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

// Mapa CT -> arquivo, lido do código dos testes (cada CT existe em um único arquivo).
function mapTestFiles() {
  const map = {};
  const walk = (dir) =>
    fs.readdirSync(rel(dir), { withFileTypes: true }).forEach((e) => {
      const p = `${dir}/${e.name}`;
      if (e.isDirectory()) return walk(p);
      if (!p.endsWith('.cy.ts')) return;
      (read(p).match(CT_RE) || []).forEach((ct) => (map[ct] ??= p));
    });
  walk('cypress/e2e');
  return map;
}

// ---------- Resultados ----------
const collectTests = (suite, out) => {
  (suite.tests || []).forEach((t) => out.push(t));
  (suite.suites || []).forEach((s) => collectTests(s, out));
  return out;
};

const evidenceOf = (raw) => {
  try {
    const ctx = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const list = Array.isArray(ctx) ? ctx : ctx ? [ctx] : [];
    return (list.find((c) => c && c.title === EVIDENCE_TITLE) || {}).value || null;
  } catch {
    return null;
  }
};

function fromReports() {
  const tests = [];
  let ranAt = null;
  REPORT_DIRS.forEach((dir) => {
    const file = `${dir}/index.json`;
    if (!fs.existsSync(rel(file))) return;
    const report = JSON.parse(read(file));
    ranAt = [ranAt, report.stats && report.stats.end].filter(Boolean).sort().pop() || ranAt;
    (report.results || []).forEach((result) => {
      const found = [];
      (result.suites || []).forEach((s) => collectTests(s, found));
      found.forEach((t) =>
        tests.push({
          file: normFile(result.file),
          title: t.title,
          state: t.state,
          duration: t.duration,
          error: t.err && t.err.message ? t.err.message : null,
          evidence: evidenceOf(t.context),
        }),
      );
    });
  });
  return tests.length ? { source: 'pipeline', ranAt, tests } : null;
}

function fromLocalResults(ctFiles) {
  const lines = read(LOCAL_RESULTS).split('\n').filter(Boolean);
  if (!lines.length) return null;
  const latest = new Map();
  lines.forEach((line) => {
    const [at, status, file, title, ...err] = line.split(' | ');
    if (!title) return;
    const realFile = file && file.includes('cypress/e2e/') ? normFile(file) : ctFiles[ctOf(title)];
    if (!realFile) return;
    latest.set(`${realFile}::${title}`, {
      at,
      file: realFile,
      title,
      state: status === 'PASSOU' ? 'passed' : 'failed',
      duration: null,
      error: err.length ? err.join(' | ') : null,
      evidence: null,
    });
  });
  const tests = [...latest.values()];
  const ranAt = tests.map((t) => t.at).sort().pop();
  return { source: 'local', ranAt, tests };
}

// ---------- Montagem ----------
function build() {
  const scenarios = parseScenarios();
  const observations = parseObservations();
  const ctFiles = mapTestFiles();
  const run = fromReports() || fromLocalResults(ctFiles) || { source: 'nenhuma', ranAt: null, tests: [] };

  const tests = run.tests.map((t) => {
    const id = ctOf(t.title);
    const level = t.file.split('/')[2];
    const layer = t.file.split('/')[3];
    const expectedFailure = level === 'expected-failures';
    // Falha esperada que passou: o defeito pode ter sido corrigido (ou o teste quebrou).
    const verdict = expectedFailure
      ? t.state === 'failed'
        ? 'bug-confirmado'
        : 'investigar'
      : t.state === 'passed'
        ? 'aprovado'
        : 'reprovado';
    return { ...t, id, level, layer, verdict, obs: observations.filter((o) => o.tests.includes(id)).map((o) => o.id) };
  });

  const env = process.env;
  const repoUrl = env.GITHUB_REPOSITORY ? `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}` : null;
  const data = {
    generatedAt: new Date().toISOString(),
    source: run.source,
    ranAt: run.ranAt,
    repoUrl,
    branch: env.GITHUB_REF_NAME || null,
    runUrl: repoUrl && env.GITHUB_RUN_ID ? `${repoUrl}/actions/runs/${env.GITHUB_RUN_ID}` : null,
    scenarios,
    observations,
    tests,
  };

  const outDir = rel('dashboard', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'results.js'), `window.__DASHBOARD__ = ${JSON.stringify(data)};\n`);

  const investigate = tests.filter((t) => t.verdict === 'investigar');
  if (env.GITHUB_ACTIONS) {
    investigate.forEach((t) =>
      console.log(`::warning title=Falha esperada passou::${t.title} (${t.file}): o defeito foi corrigido ou o teste quebrou.`),
    );
  }
  console.log(
    `Dashboard: ${tests.length} testes (origem: ${run.source}), ${observations.length} observações, ` +
      `${investigate.length} falha(s) esperada(s) que passaram.`,
  );
}

module.exports = build;
if (require.main === module) build();

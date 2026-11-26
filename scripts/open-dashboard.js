// Gera os dados com o último resultado disponível e abre o dashboard no navegador padrão.
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const build = require('./build-dashboard-data');

build();

const file = path.resolve(__dirname, '..', 'dashboard', 'index.html');
const [cmd, args] =
  process.platform === 'win32'
    ? ['cmd', ['/c', 'start', '""', file]]
    : process.platform === 'darwin'
      ? ['open', [file]]
      : ['xdg-open', [file]];
spawnSync(cmd, args, { stdio: 'ignore' });

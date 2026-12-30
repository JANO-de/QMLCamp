// node run-selftest.js   (from the repo root)
// Loads the same order as planner/index.html: registry, every builtin module, then core + tests.
const fs = require('fs'), vm = require('vm'), path = require('path');
global.window = global;
const run = (f) => vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
const files = ['planner/core/registry.js']
  .concat(fs.readdirSync('planner/modules').filter((f) => f.endsWith('.js') && f !== 'index.js' && !f.startsWith('_')).sort().map((f) => 'planner/modules/' + f))
  .concat(['planner/core/model.js', 'planner/core/migrate.js', 'planner/core/store.js', 'planner/core/history.js', 'planner/templates.js'].filter((f) => fs.existsSync(f)))
  .concat(fs.existsSync('planner/core/obsidian.js') ? ['planner/core/obsidian.js'] : [])
  .concat(['planner/selftest.js']);
files.forEach(run);
let p = 0, f = 0;
PlannerSelfTest((n, ok, d) => { ok ? p++ : f++; if (!ok) console.log('FAIL', n, '\n', d); });
console.log(p + ' passed, ' + f + ' failed');
process.exit(f ? 1 : 0);

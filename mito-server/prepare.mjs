// Use the exact same combat, shop and quiz rules on the server and in the browser.
import { readFileSync, writeFileSync } from 'node:fs';
const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const rules = ['artists', 'combat', 'stock', 'match', 'surreal'].map((module) =>
  read('../games/mitochess/' + module + '.js'),
);
rules.push(
  'const script = ' + JSON.stringify(read('Mito.gs')) + ';',
  'export {Atelier, Combat, Studio, Muse, Dream, poolTools, Match, script};',
);
writeFileSync(new URL('engine.gen.js', import.meta.url), rules.join('\n;\n'));

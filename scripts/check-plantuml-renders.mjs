// PlantUML embeds its input in generated SVGs. Check it without invoking Java or dot.
import assert from 'node:assert/strict';
import { globSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { inflateRawSync } from 'node:zlib';

const root = resolve(import.meta.dirname, '../src/examples');
const plantuml = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const base64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
let count = 0;
for (const file of globSync('*/syntax/plantuml.puml', { cwd: root })) {
  const example = dirname(dirname(file));
  const source = readFileSync(join(root, file), 'utf8').replaceAll('\r\n', '\n');
  // PlantUML omits the diagram delimiters and leading blank lines from its metadata.
  const body = source.match(/^\s*@startuml\b[^\n]*\n([\s\S]*?)^\s*@enduml\b/m)?.[1];
  assert.ok(body !== undefined, `${file}: missing @startuml or @enduml`);
  const render = join(root, example, 'render');
  const svgs = readdirSync(render).filter((f) => /^plantuml_.*\.svg$/.test(f));
  assert.ok(svgs.length > 0, `${example}: missing PlantUML SVG`);
  for (const svg of svgs) {
    const data = readFileSync(join(render, svg), 'utf8');
    const encoded = data.match(/<\?plantuml-src ([0-9A-Za-z_-]+)\?>/)?.[1];
    assert.ok(encoded, `${example}/${svg}: missing embedded PlantUML source`);
    const compressed = encoded.replace(/./g, (c) => base64[plantuml.indexOf(c)]);
    const embedded = inflateRawSync(Buffer.from(compressed, 'base64')).toString('utf8');
    assert.ok(
      embedded.trim() === body.trim(),
      `${example}/${svg} is stale. Run npm run render -- --engine plantuml --example ${example}`,
    );
    count++;
  }
}
console.log(`Verified the embedded source in ${count} PlantUML SVGs.`);

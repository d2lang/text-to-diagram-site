import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  readFileSync,
  mkdirSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const require = createRequire(import.meta.url);
const versions = require('../../src/constant/renderers.json');
const examples = resolve(import.meta.dirname, '../../src/examples');
const {
  values: { engine, example },
} = parseArgs({
  options: { engine: { type: 'string' }, example: { type: 'string' } },
});
const languages = ['d2', 'mermaid', 'graphviz', 'plantuml'];
if (engine && !languages.includes(engine)) throw Error('Unknown engine: ' + engine);
const enabled = (lang) => !engine || engine === lang;

function run(bin, args, options) {
  const r = spawnSync(bin, args, {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    ...options,
  });
  if (r.error) throw r.error;
  if (r.status !== 0 || /No or improper image=|Syntax Error|Exception:/.test(r.stderr)) {
    throw Error([bin, ...args].join(' ') + '\n' + (r.stderr || r.stdout.slice(0, 1000)));
  }
  return r;
}
function version(actual, expected, engine) {
  assert.equal(actual, expected, engine + ' must match src/constant/renderers.json');
}

const dirs = readdirSync(examples)
  .filter((name) => /^\d+_/.test(name))
  .filter((name) => !example || name === example || name.replace(/^\d+_/, '') === example)
  .sort((a, b) => parseInt(a) - parseInt(b));
if (!dirs.length) throw Error('Unknown example: ' + example);
const plant = process.env.PLANTUML_JAR
  ? [
      process.env.JAVA || 'java',
      '-Djava.awt.headless=true',
      '-jar',
      resolve(process.env.PLANTUML_JAR),
    ]
  : ['plantuml'];
const [plantBin, ...plantArgs] = plant;

let d2, browser, renderMermaid;
try {
  if (enabled('d2')) {
    const { D2 } = await import('@d2lang/d2');
    d2 = new D2();
    version((await d2.version()).replace(/^v/, ''), versions.d2, 'D2');
    version(await d2.jsVersion(), versions.d2js, 'D2.js');
  }
  if (enabled('mermaid')) {
    // Installed separately so routine builds do not need Chrome.
    const puppeteer = (await import('puppeteer')).default;
    ({ renderMermaid } = await import('@mermaid-js/mermaid-cli'));
    version(require('mermaid/package.json').version, versions.mermaid, 'Mermaid');
    version(
      JSON.parse(
        readFileSync(
          new URL('../package.json', import.meta.resolve('@mermaid-js/mermaid-cli')),
        ),
      ).version,
      versions.mermaidCli,
      'Mermaid CLI',
    );
    browser = await puppeteer.launch();
  }
  if (enabled('graphviz') || enabled('plantuml')) {
    version(
      run('dot', ['-V']).stderr.match(/version (\S+)/)?.[1],
      versions.graphviz,
      'Graphviz',
    );
  }
  if (enabled('plantuml')) {
    version(
      run(plantBin, [...plantArgs, '-version']).stdout.match(
        /PlantUML version (\S+)/i,
      )?.[1],
      versions.plantuml,
      'PlantUML',
    );
    // PlantUML can override the dot on PATH through GRAPHVIZ_DOT.
    const tested = run(plantBin, [...plantArgs, '-testdot']);
    version(
      (tested.stdout + tested.stderr).match(/graphviz version (\S+)/i)?.[1],
      versions.graphviz,
      'PlantUML Graphviz',
    );
  }
  for (const name of dirs) {
    const cwd = join(examples, name);
    const input = (filename) => readFileSync(join(cwd, 'syntax', filename), 'utf8');
    const has = (filename) => existsSync(join(cwd, 'syntax', filename));
    const assets = join(cwd, 'assets');
    const images = new Map();
    if (existsSync(join(assets, 'sources.json'))) {
      for (const [url, file] of Object.entries(
        JSON.parse(readFileSync(join(assets, 'sources.json'))),
      )) {
        const data =
          'data:image/svg+xml;base64,' +
          readFileSync(join(assets, file)).toString('base64');
        images.set(url, data);
        images.set('assets/' + file, data);
      }
    }
    const embed = (text) => {
      for (const [url, data] of images) text = text.replaceAll(url, data);
      return text;
    };
    const outputs = new Map();
    const standalone = (svg) => {
      assert.match(svg, /<svg\b/);
      // A link may open an external page, but image assets must travel with the SVG.
      assert.doesNotMatch(
        svg,
        /<(?:image|img)\b[^>]*?\s(?:xlink:href|href|src)="(?!data:|#)/i,
      );
      return svg;
    };
    const save = (id, svg) => outputs.set(id + '.svg', standalone(svg));
    if (d2 && has('d2.d2')) {
      const original = join(cwd, 'original.d2');
      if (existsSync(original)) {
        // Preserve the complete project diagram and its own layout settings.
        const { title, originalLayout = 'tala' } = JSON.parse(
          readFileSync(join(cwd, 'source.json'), 'utf8'),
        );
        const image = join(cwd, 'original.svg');
        if (originalLayout === 'dagre') {
          // Preserve the complete project's historical render as recorded.
          standalone(readFileSync(image, 'utf8'));
        } else {
          const svg = await d2.renderSVG(readFileSync(original, 'utf8'), {
            title,
            layout: originalLayout,
          });
          writeFileSync(image, standalone(embed(svg)));
        }
      }
      for (const layout of ['tala', 'elk']) {
        const title = 'D2 ' + name.replace(/^\d+_/, '') + ' example';
        save(
          'd2_' + layout,
          embed(await d2.renderSVG(input('d2.d2'), { layout, title })),
        );
      }
    }
    if (browser && has('mermaid.mmd')) {
      const definition = input('mermaid.mmd');
      // Sequence diagrams position participants and messages on a fixed timeline.
      const layouts = /^sequenceDiagram\b/m.test(definition)
        ? ['sequence']
        : ['dagre', 'elk'];
      for (const layout of layouts) {
        const { data } = await renderMermaid(browser, embed(definition), 'svg', {
          svgId: 'mermaid-' + name,
          backgroundColor: 'white',
          mermaidConfig: {
            ...(layout === 'sequence' ? {} : { layout }),
            handDrawnSeed: 1,
            deterministicIds: true,
            deterministicIDSeed: name,
          },
        });
        save('mermaid_' + layout, Buffer.from(data).toString());
      }
    }
    if (enabled('graphviz') && has('graphviz.dot')) {
      for (const layout of ['dot', 'neato']) {
        save(
          'graphviz_' + layout,
          embed(
            run('dot', ['-K' + layout, '-Tsvg', 'syntax/graphviz.dot'], { cwd }).stdout,
          ),
        );
      }
    }
    if (enabled('plantuml') && has('plantuml.puml')) {
      const layout = name.endsWith('_sequence') ? 'sequence' : 'dot';
      save(
        'plantuml_' + layout,
        run(plantBin, [...plantArgs, '-charset', 'UTF-8', '-tsvg', '-pipe'], {
          cwd,
          input: input('plantuml.puml'),
        }).stdout,
      );
    }
    // Prune only the selected engines in this example, after all renders succeed.
    const outputDir = join(cwd, 'render');
    mkdirSync(outputDir, { recursive: true });
    for (const [filename, svg] of outputs) writeFileSync(join(outputDir, filename), svg);
    for (const filename of readdirSync(outputDir)) {
      const lang = filename.split('_')[0];
      if (
        languages.includes(lang) &&
        enabled(lang) &&
        filename.endsWith('.svg') &&
        !outputs.has(filename)
      ) {
        unlinkSync(join(outputDir, filename));
      }
    }
    console.log(name);
  }
} finally {
  await browser?.close();
  await d2?.dispose();
}

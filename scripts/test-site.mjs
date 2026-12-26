// Verify a local static export, or the deployment at SITE_URL, against this checkout.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { chromium, webkit, firefox } from 'playwright';

import { checkComparisonInfo } from './test-comparison-info.mjs';

const examples = new URL('../src/examples/', import.meta.url);
const out = new URL('../out/', import.meta.url);
const types = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  json: 'application/json',
  wasm: 'application/wasm',
  png: 'image/png',
  webp: 'image/webp',
};
let base = process.env.SITE_URL;
let server;
if (!base) {
  // Keep tests independent of deployed rewrites, analytics, and a fixed local port.
  await readFile(new URL('index.html', out));
  server = createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = new URL('.' + (pathname === '/' ? '/index.html' : pathname), out);
    try {
      if (!file.href.startsWith(out.href)) throw Error('Outside export');
      const bytes = await readFile(file);
      res
        .writeHead(200, {
          'content-type':
            types[path.extname(file.pathname).slice(1)] ?? 'application/octet-stream',
        })
        .end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
}

async function check(browserName) {
  const browser = await { chromium, webkit, firefox }[browserName].launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    await page.route('**/js/script.js', (r) =>
      r.fulfill({ body: '', contentType: 'text/javascript' }),
    );
    const res = await page.goto(
      new URL('/?example=trees&a=mermaid&b=d2&layout_a=elk&layout_b=dagre', base).href,
    );
    assert.equal(res.status(), 200);
    const left = page.getByRole('region', { name: 'Comparison 1', exact: true });
    const right = page.getByRole('region', { name: 'Comparison 2', exact: true });
    const leftLang = left.getByLabel('First language');
    const leftLayout = left.getByLabel('Layout 1');
    async function waitSelection(control, value) {
      await control
        .locator(`option:checked[value="${value}"]`)
        .waitFor({ state: 'attached' });
    }
    await waitSelection(leftLang, 'mermaid');
    await waitSelection(leftLayout, 'elk');
    await right.getByRole('img', { name: 'Trees rendered by D2 with TALA' }).waitFor();
    assert.equal(await right.getByLabel('Layout 2').count(), 0);
    await page.waitForURL((u) => !u.searchParams.has('layout_b'));
    assert.equal(new URL(page.url()).searchParams.get('layout_a'), 'elk');
    await page.waitForFunction(
      () =>
        document.querySelector('section[aria-label="Comparison 1"] img[alt*=" with ELK"]')
          ?.naturalWidth > 0,
    );
    await checkComparisonInfo(page);
    await page.reload();
    await waitSelection(leftLayout, 'elk');
    await leftLang.selectOption('graphviz');
    await waitSelection(leftLayout, 'dot');
    await page.waitForURL(
      (u) => !u.searchParams.has('layout_a') && u.searchParams.get('a') === 'graphviz',
    );
    assert.equal(new URL(page.url()).searchParams.has('layout_a'), false);
    assert.equal(new URL(page.url()).searchParams.has('layout_b'), false);

    // The same layout names are still valid for Mermaid, on either side.
    await page.goto(
      new URL('/?example=trees&b=mermaid&layout_a=ElK&layout_b=dagre', base).href,
    );
    await waitSelection(right.getByLabel('Layout 2'), 'dagre');
    await left.getByRole('img', { name: 'Trees rendered by D2 with TALA' }).waitFor();
    await page.waitForURL((u) => !u.searchParams.has('layout_a'));
    assert.equal(new URL(page.url()).searchParams.get('layout_b'), 'dagre');

    let count = 0;
    let missing = 0;
    for (const dir of (await readdir(examples)).filter((d) => /^\d+_/.test(d)).sort()) {
      const name = dir.replace(/^\d+_/, '');
      const folder = new URL(dir + '/', examples);
      const metadata = new URL('source.json', folder);
      const credit = existsSync(metadata)
        ? JSON.parse(await readFile(metadata, 'utf8'))
        : undefined;
      const title =
        credit?.title ??
        { wiiu: 'Wii U', latex: 'LaTeX' }[name] ??
        name[0].toUpperCase() + name.slice(1);
      await page
        .locator('#choices')
        .getByRole('button', { name: title, exact: true })
        .click();
      await page
        .locator('#choices button[aria-pressed="true"]')
        .filter({ hasText: title })
        .waitFor();
      if (credit) {
        const attribution = page.locator('#project-source');
        const sourceLink = attribution.getByRole('link', {
          name: credit.project,
          exact: true,
        });
        assert.equal(await sourceLink.getAttribute('href'), credit.url);
        assert.equal(
          await attribution
            .getByRole('link', { name: credit.license, exact: true })
            .getAttribute('href'),
          `https://github.com/d2lang/text-to-diagram-site/blob/master/src/examples/${dir}/LICENSE.txt`,
        );
        await attribution.getByText(credit.adaptation, { exact: true }).waitFor();
        const editUrl = new URL(
          await attribution
            .getByRole('link', { name: 'Edit complete diagram in D2 Playground' })
            .getAttribute('href'),
        );
        assert.equal(editUrl.origin, 'https://play.d2lang.com');
        assert.equal(editUrl.searchParams.has('layout'), false);
        const originalFile = new URL('original.d2', folder);
        const excerpt = existsSync(originalFile);
        const fullSource = await readFile(
          excerpt ? originalFile : new URL('syntax/d2.d2', folder),
        );
        assert.ok(
          inflateRawSync(
            Buffer.from(editUrl.searchParams.get('script'), 'base64url'),
          ).equals(fullSource),
        );
        assert.doesNotMatch(fullSource.toString(), /layout-engine:\s*(dagre|elk)/i);
        const fullSvg = await readFile(
          new URL(excerpt ? 'original.svg' : 'render/d2_tala.svg', folder),
        );
        const fullUrl = await attribution
          .getByRole('link', { name: 'View complete diagram' })
          .getAttribute('href');
        assert.ok(fullUrl);
        const fullRes = await page.request.get(new URL(fullUrl, base).href);
        assert.equal(fullRes.status(), 200);
        assert.ok(fullSvg.equals(await fullRes.body()), dir + ' full original diagram');
      }
      const archive = new URL('archive/', folder);
      if (existsSync(archive)) {
        for (const file of await readdir(archive)) {
          const res = await page.request.get(
            new URL('/_next/static/media/' + file, base).href,
          );
          assert.equal(res.status(), 200, file);
          assert.ok(
            (await res.body()).equals(await readFile(new URL(file, archive))),
            file,
          );
        }
      }
      const files = await readdir(new URL(dir + '/render/', examples));
      for (const lang of ['d2', 'graphviz', 'mermaid', 'plantuml']) {
        await leftLang.selectOption(lang);
        await waitSelection(leftLang, lang);
        const renders = files.filter(
          (f) => f.startsWith(lang + '_') && f.endsWith('.svg'),
        );
        if (!renders.length) {
          const reason = (
            await readFile(new URL(dir + '/error/' + lang, examples), 'utf8')
          ).trim();
          assert.ok(reason);
          await left.getByText(reason, { exact: true }).waitFor();
          assert.equal(await left.locator('img[alt*=" rendered by "]').count(), 0);
          missing++;
          continue;
        }
        await left.locator('.highlighted-code pre .line').first().waitFor();
        if (lang === 'd2') {
          assert.deepEqual(renders, ['d2_tala.svg']);
          assert.equal(await leftLayout.count(), 0);
          await left.getByText('TALA', { exact: true }).waitFor();
        } else {
          assert.equal(
            await leftLayout.locator('option').count(),
            renders.length,
            dir + '/' + lang,
          );
        }
        for (const file of renders) {
          const layout = file.slice(lang.length + 1, -4);
          if (lang !== 'd2') {
            await leftLayout.selectOption(layout);
            await waitSelection(leftLayout, layout);
          }
          const labels = {
            dagre: 'Dagre',
            elk: 'ELK',
            tala: 'TALA',
            dot: 'dot',
            neato: 'neato',
            sequence: 'Sequence',
          };
          const languages = {
            d2: 'D2',
            mermaid: 'Mermaid',
            graphviz: 'Graphviz',
            plantuml: 'PlantUML',
          };
          const obj = left.getByRole('img', {
            name: title + ' rendered by ' + languages[lang] + ' with ' + labels[layout],
            exact: true,
          });
          const url = await obj.getAttribute('src');
          const expected = await readFile(new URL(dir + '/render/' + file, examples));
          const response = await page.request.get(new URL(url, base).href);
          assert.equal(response.status(), 200);
          assert.ok(
            expected.equals(await response.body()),
            dir + '/' + file + ' does not match the checked-in SVG',
          );
          await page.waitForFunction((want) => {
            const img = document.querySelector(
              'section[aria-label="Comparison 1"] img[alt*=" rendered by "]',
            );
            return (
              img?.getAttribute('src') === want &&
              img.complete &&
              img.naturalWidth > 0 &&
              img.naturalHeight > 0 &&
              img.getBoundingClientRect().height > 0
            );
          }, url);
          count++;
        }
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await checkComparisonInfo(page);
    await page
      .locator('#choices')
      .getByRole('button', { name: 'Basic', exact: true })
      .click();
    await leftLang.selectOption('d2');
    // Test the text passed to the clipboard without changing the host clipboard.
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text) => {
            window.copiedExample = text;
          },
        },
      }),
    );
    await left.getByRole('button', { name: 'Copy source' }).click();
    await left.getByText('Copied', { exact: true }).waitFor();
    assert.equal(
      await page.evaluate(() => window.copiedExample),
      await readFile(new URL('0_basic/syntax/d2.d2', examples), 'utf8'),
    );
    assert.equal(
      await left.getByRole('link', { name: 'Open playground' }).getAttribute('href'),
      'https://play.d2lang.com/',
    );
    await left.getByRole('button', { name: 'Edit D2' }).click();
    await left.getByLabel('D2 source').fill('Input -> Output');
    await left.getByRole('button', { name: 'Render', exact: true }).click();
    await page.waitForFunction(async () => {
      const img = document.querySelector('img[alt="Edited D2 diagram using TALA"]');
      if (!img?.complete || !img.naturalWidth) return false;
      const svg = await (await fetch(img.src)).text();
      return svg.includes('>Input<') && svg.includes('>Output<');
    });
    await left.getByLabel('D2 source').fill('a: {');
    await left.getByRole('button', { name: 'Render', exact: true }).click();
    await left.getByRole('alert').waitFor();
    await left.getByLabel('D2 source').fill('Recovered -> Diagram');
    await left.getByRole('button', { name: 'Render', exact: true }).click();
    await left.getByRole('img', { name: 'Edited D2 diagram using TALA' }).waitFor();
    await left.getByRole('button', { name: 'Back to example' }).click();
    await left.locator('img[alt*=" rendered by "]').waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
      'mobile horizontal overflow',
    );

    await page.goto(new URL('/?example=unknown&a=unknown&layout_a=unknown', base).href);
    await waitSelection(leftLang, 'd2');
    assert.equal(
      await page.locator('#choices button[aria-pressed="true"]').innerText(),
      'Basic',
    );
    assert.deepEqual(errors, [], 'browser errors');
    console.log(
      `${browserName}: ${count} checked-in SVGs, ${missing} documented gaps, shared links, mobile and live D2 editing passed.`,
    );
  } finally {
    await browser.close();
  }
}
try {
  for (const name of (process.env.BROWSERS ?? 'chromium').split(','))
    await check(name.trim());
} finally {
  server?.close();
}

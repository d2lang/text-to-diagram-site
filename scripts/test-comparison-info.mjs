import assert from 'node:assert/strict';

import versions from '../src/constant/renderers.json' with { type: 'json' };

// Exercise the visible controls and verify that the structured data describes
// the same tools and answers, including when a shared comparison URL is open.
export async function checkComparisonInfo(page) {
  assert.equal(
    await page.locator('link[rel=canonical]').getAttribute('href'),
    'https://text-to-diagram.com/',
  );
  const schemas = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) => scripts.map((script) => JSON.parse(script.textContent)));
  const tools = schemas.find((schema) => schema['@type'] === 'ItemList').itemListElement;
  assert.deepEqual(
    Object.fromEntries(
      tools.map(({ item }) => [item.name.toLowerCase(), item.softwareVersion]),
    ),
    {
      d2: versions.d2,
      mermaid: versions.mermaid,
      plantuml: versions.plantuml,
      graphviz: versions.graphviz,
    },
  );

  const faq = schemas.find((schema) => schema['@type'] === 'FAQPage').mainEntity;
  assert.ok(faq.length > 0);
  const normalize = (text) => text.replace(/\s+/g, ' ').trim();
  for (const question of faq) {
    const button = page.getByRole('button', { name: question.name, exact: true });
    await button.press('Enter');
    const answer = page.locator('#' + (await button.getAttribute('aria-controls')));
    await answer.waitFor({ state: 'visible' });
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    assert.equal(
      normalize(await answer.innerText()),
      normalize(question.acceptedAnswer.text),
    );
    await button.press('Space');
    await answer.waitFor({ state: 'hidden' });
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
  }

  const features = page.locator('#features');
  const selectors = [
    features.getByRole('combobox', { name: 'First language' }),
    features.getByRole('combobox', { name: 'Second language' }),
  ];
  for (const selector of selectors) {
    assert.ok(
      await selector.evaluate(
        (el) => el.clientWidth >= el.parentElement.clientWidth - 2 && el.clientWidth > 48,
      ),
      'The native selector should cover its visible label.',
    );
  }
  for (const [left, right] of [
    ['d2', 'plantuml'],
    ['mermaid', 'graphviz'],
  ]) {
    await selectors[0].selectOption(left);
    await selectors[1].selectOption(right);
    for (const lang of [left, right]) {
      await features
        .getByRole('link', { name: new RegExp(versions[lang].replaceAll('.', '\\.')) })
        .waitFor();
    }
  }
}

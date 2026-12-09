import { deflateRawSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { GetStaticProps } from 'next';
import path from 'node:path';
import * as React from 'react';

import { makeHighlighter } from '@/lib/highlight';

import Comparisons, { type Example } from '@/components/Comparisons';
import FAQ from '@/components/faq';
import Features from '@/components/Features';
import Layout from '@/components/layout/Layout';
import UnderlineLink from '@/components/links/UnderlineLink';
import Seo from '@/components/Seo';
import SoftwareSchema from '@/components/SoftwareSchema';

import Hero from '~/images/hero.webp';
import Hero1024 from '~/images/hero_1024.webp';
import Hero1280 from '~/images/hero_1280.webp';
import GithubDark from '~/svg/github_dark.svg';
import Switch from '~/svg/switch.svg';

export default function HomePage(props: { examples: Example[] }) {
  return (
    <Layout>
      <Seo />
      <SoftwareSchema />

      <main>
        <section className='bg-white'>
          <div className='flex flex-col items-center justify-center text-center'>
            <div className='dots-white relative flex w-full flex-col items-center justify-center'>
              <div className='dots-blue absolute left-0 bottom-0 top-0 right-0'></div>
              <div className='z-10 mt-auto flex flex-col items-center justify-center'>
                <Switch className='text-9xl' />
                <h1 className='flex flex-col items-center text-2xl font-extrabold sm:text-4xl lg:text-5xl'>
                  <span>Text to Diagram Tools Comparison</span>
                  <span className='p-2'>
                    Compare{' '}
                    <span className='purple-gradient bg-clip-text text-transparent'>
                      D2, Mermaid, PlantUML & Graphviz
                    </span>{' '}
                    side-by-side
                  </span>
                </h1>
              </div>
              <picture className='z-10 -mb-6 mt-4 w-10/12 max-w-[1280px]'>
                <source
                  media='(min-width: 1280px)'
                  srcSet={Hero1280.src}
                  width={Hero1280.width}
                  height={Hero1280.height}
                />
                <source
                  media='(min-width: 1024px)'
                  srcSet={Hero1024.src}
                  width={Hero1024.width}
                  height={Hero1024.height}
                />
                <img
                  src={Hero.src}
                  width={Hero.width}
                  height={Hero.height}
                  fetchPriority='high'
                  className='h-auto w-full'
                  alt='Diagram comparison showing D2, Mermaid, PlantUML and Graphviz syntax examples side by side'
                />
              </picture>
              <div className='z-10 mt-auto h-[24px] w-full bg-hero-shadow' />
            </div>
            <div className='layout pt-8'>
              <Comparisons examples={props.examples} />
            </div>
            <div className='layout pt-8'>
              <Features />
            </div>
          </div>
          <div className='w-full bg-steel-800 pt-8'>
            <FAQ />
          </div>

          <footer className='mt-auto bg-steel-900 text-white'>
            <div className='layout flex justify-between py-4'>
              <div>
                Maintained by{' '}
                <UnderlineLink href='https://d2lang.com'>the D2 project</UnderlineLink>
              </div>
              <a
                href='https://github.com/d2lang/text-to-diagram-site'
                target='_blank'
                rel='noreferrer'
                aria-label='Text to Diagram on GitHub'
              >
                <GithubDark aria-hidden='true' className='text-2xl' />
              </a>
            </div>
          </footer>
        </section>
      </main>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  const root = path.resolve(process.cwd(), 'src/examples');

  const highlighter = await makeHighlighter();
  const examples: Example[] = [];
  const highlightDir = path.join(process.cwd(), 'public', 'highlight');
  fs.mkdirSync(highlightDir, { recursive: true });
  for (const exampleName of fs
    .readdirSync(root)
    .filter((dir) => /^\d+_/.test(dir))
    .sort((a, b) => parseInt(a) - parseInt(b))) {
    const description = fs.readFileSync(
      path.resolve(root, exampleName, 'description.txt'),
      { encoding: 'utf8' },
    );
    const name = exampleName.replace(/[0-9]+_/g, '');
    const example: Example = {
      name,
      description,
      syntax: {},
      highlighted: {},
      render: {},
      error: {},
    };
    const exampleDir = path.join(root, exampleName);
    const attribution = path.join(exampleDir, 'source.json');
    if (fs.existsSync(attribution)) {
      const source = JSON.parse(fs.readFileSync(attribution, 'utf8'));
      const original = path.join(exampleDir, 'original.d2');
      const excerpt = fs.existsSync(original);
      const full = fs.readFileSync(
        excerpt ? original : path.join(exampleDir, 'syntax', 'd2.d2'),
      );
      const layout = source.originalLayout ?? 'tala';
      const params = new URLSearchParams({
        layout: layout === 'dagre' ? 'tala' : layout,
        script: deflateRawSync(full)
          .toString('base64')
          .replaceAll('+', '-')
          .replaceAll('/', '_'),
      });
      example.source = {
        ...source,
        fullImage: `d2-${name}-${excerpt ? 'original' : layout}`,
        playground: 'https://play.d2lang.com/?' + params,
        notice: `https://github.com/d2lang/text-to-diagram-site/blob/master/src/examples/${exampleName}/LICENSE.txt`,
      };
    }
    const assetsDir = path.join(root, exampleName, 'assets');
    const manifest = path.join(assetsDir, 'sources.json');
    if (fs.existsSync(manifest)) {
      const icons: Record<string, string> = JSON.parse(fs.readFileSync(manifest, 'utf8'));
      example.assets = Object.fromEntries(
        Object.entries(icons).map(([url, file]) => [
          url,
          'data:image/svg+xml;base64,' +
            fs.readFileSync(path.join(assetsDir, file)).toString('base64'),
        ]),
      );
    }
    for (const langPath of fs.readdirSync(path.resolve(root, exampleName, 'syntax'))) {
      const text = fs.readFileSync(path.resolve(root, exampleName, 'syntax', langPath), {
        encoding: 'utf8',
      });
      const lang = langPath.substring(0, langPath.lastIndexOf('.'));
      example.syntax[lang] = text;
      const html = highlighter.highlight(text, lang);
      // Prerender the two default samples. Other samples share content-addressed
      // files so switching examples never requires a client-side highlighter.
      if (name === 'basic' && (lang === 'd2' || lang === 'plantuml')) {
        example.highlighted[lang] = html;
      } else {
        const hash = createHash('sha256').update(html).digest('hex').slice(0, 16);
        const file = `${name}-${lang}-${hash}.json`;
        fs.writeFileSync(path.join(highlightDir, file), JSON.stringify(html));
        example.highlighted[lang] = `/highlight/${file}`;
      }
    }
    for (const f of fs.readdirSync(path.resolve(root, exampleName, 'render'))) {
      const lang = f.split('_')[0];
      const layout = f.split('_')[1].split('.')[0];
      if (!example.render[lang]) {
        example.render[lang] = {};
      }
      example.render[lang][layout] = `${lang}-${name}-${layout}`;
    }
    if (fs.existsSync(path.resolve(root, exampleName, 'error'))) {
      for (const lang of fs.readdirSync(path.resolve(root, exampleName, 'error'))) {
        const text = fs.readFileSync(path.resolve(root, exampleName, 'error', lang), {
          encoding: 'utf8',
        });
        example.error[lang] = text;
      }
    }
    examples.push(example);
  }

  highlighter.dispose();
  return {
    props: {
      examples,
    },
  };
};

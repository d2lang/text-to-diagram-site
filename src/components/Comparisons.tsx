import React from 'react';

import { changeComparison, useComparisonQuery } from '@/lib/comparisonQuery';
import { getImage } from '@/lib/imgImports';
import CodeBlock from '@/components/CodeBlock';
import D2Editor from '@/components/D2Editor';
import LanguageDropdown, {
  getCanonicalName,
  getLogo,
} from '@/components/LanguageDropdown';
import Tooltip from '@/components/Tooltip';
import SourceActions from '@/components/SourceActions';
import { LangNames, LayoutCapitalizedNames, LayoutOrder } from '@/constant/langs';

import Info from '~/svg/info.svg';
import Link from '~/svg/link.svg';

export type Example = {
  name: string;
  source?: {
    title: string;
    project: string;
    url: string;
    license: string;
    adaptation: string;
    fullImage: string;
    playground: string;
    notice: string;
  };
  description: string;
  syntax: Record<string, string>;
  assets?: Record<string, string>;
  highlighted: Record<string, string>;
  render: Record<string, Record<string, string>>;
  error: Record<string, string>;
};

const exampleTitle = ({ name, source }: Example) =>
  source?.title ??
  ({ wiiu: 'Wii U', latex: 'LaTeX' } as Record<string, string>)[name] ??
  name.charAt(0).toUpperCase() + name.slice(1);

const languages: Record<string, { link: string; description: string }> = {
  d2: {
    link: 'https://d2lang.com',
    description:
      'D2 describes diagrams with shapes, connections and containers. Its Go compiler also runs in browsers and Node.js through D2.js. D2 uses TALA to lay out these diagrams.',
  },
  plantuml: {
    link: 'https://plantuml.com',
    description:
      'PlantUML uses text to describe sequence, class and other UML diagrams. It also supports diagrams outside UML, including Gantt charts, network diagrams and mind maps. Each family has its own syntax.',
  },
  mermaid: {
    link: 'https://mermaid.js.org',
    description:
      'Mermaid is a JavaScript diagramming library. Its text formats cover flowcharts, sequences, entity relationships and more. GitHub renders Mermaid code blocks directly in Markdown.',
  },
  graphviz: {
    link: 'https://graphviz.org/',
    description:
      'Graphviz lays out graphs described in DOT. The dot engine arranges directed graphs in layers. The neato engine uses a spring model and is also available for comparison here.',
  },
};
function LanguageInfo({ activeLang }: { activeLang: string }) {
  const { link, description } = languages[activeLang];
  const language = getCanonicalName(activeLang);
  return (
    <>
      <Tooltip
        label={`About ${language}`}
        content={
          <div className='bg-white p-4 text-steel-900'>
            <strong className='mb-2 flex items-center gap-2'>
              {getLogo(activeLang, true)} {language}
            </strong>
            <p>{description}</p>
          </div>
        }
      >
        <Info className='h-4 w-4' />
      </Tooltip>
      <a
        href={link}
        title={`${language} website`}
        aria-label={`${language} website`}
        target='_blank'
        rel='noreferrer'
        className='p-1'
      >
        <Link className='h-4 w-4' />
      </a>
    </>
  );
}

type Choice = string | string[] | undefined;
function selected(choices: string[], value: Choice, fallback = choices[0]) {
  return (
    (typeof value === 'string' &&
      choices.find((c) => c.toLowerCase() === value.toLowerCase())) ||
    fallback
  );
}

function Comparison({
  example,
  lang,
  index,
  requestedLayout,
  setLayout,
  setLang,
}: {
  example: Example;
  lang: string;
  index: number;
  requestedLayout: Choice;
  setLayout: (value: string | undefined) => void;
  setLang: (value: string) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  // Older comparisons pin an engine per column. Keep the other language's choice.
  React.useEffect(() => {
    if (lang === 'd2' && requestedLayout !== undefined) setLayout(undefined);
  }, [lang, requestedLayout, setLayout]);

  const choices = LayoutOrder.filter((name) => example.render[lang]?.[name]);
  const layout = selected(choices, requestedLayout);
  const src = layout && getImage(example.render[lang][layout]);
  const caption = `${exampleTitle(example)} rendered by ${getCanonicalName(lang)} with ${LayoutCapitalizedNames[layout]}`;
  return (
    <section
      aria-label={`Comparison ${index}`}
      className='grid min-w-0 overflow-hidden rounded-md border border-steel-200 text-left shadow-light sm:row-span-3 sm:grid-rows-subgrid sm:gap-y-0'
    >
      <div className='flex flex-wrap items-center gap-2 border-b border-steel-200 bg-steel-25 px-3'>
        <LanguageDropdown index={index} activeLang={lang} setActive={setLang} />
        {lang === 'd2' ? (
          <span className='text-xs text-steel-550'>
            Layout
            <span className='block py-1 text-sm text-steel-900'>TALA</span>
          </span>
        ) : (
          choices.length > 0 && (
            <label className='text-xs text-steel-550'>
              Layout
              <select
                aria-label={`Layout ${index}`}
                className='block cursor-pointer rounded border border-steel-200 bg-white p-1 text-sm text-steel-900'
                value={layout}
                onChange={(event) => setLayout(event.target.value)}
              >
                {choices.map((lo) => (
                  <option key={lo} value={lo}>
                    {LayoutCapitalizedNames[lo]}
                  </option>
                ))}
              </select>
            </label>
          )
        )}
        <LanguageInfo activeLang={lang} />
      </div>
      {editing && lang === 'd2' ? (
        <D2Editor
          initialSource={example.syntax.d2}
          assets={example.assets}
          onClose={() => setEditing(false)}
        />
      ) : (
        <>
          <div className='min-w-0 overflow-auto border-b border-steel-200 p-4'>
            {example.syntax[lang] && (
              <div
                className='max-h-80 overflow-auto'
                tabIndex={0}
                role='region'
                aria-label={`${getCanonicalName(lang)} source`}
              >
                <CodeBlock html={example.highlighted[lang]}>
                  {example.syntax[lang]}
                </CodeBlock>
              </div>
            )}
            {example.syntax[lang] && (
              <SourceActions
                language={lang}
                source={example.syntax[lang]}
                onEdit={() => setEditing(true)}
              />
            )}
          </div>
          <div className='flex min-w-0 items-center justify-center p-4 text-center text-steel-800'>
            {src ? (
              <a
                href={src}
                target='_blank'
                rel='noreferrer'
                title='Open full-size SVG'
                className='block w-full'
              >
                <img className='w-full' src={src} alt={caption} />
              </a>
            ) : (
              <p>{example.error[lang] || 'No example is available for this language.'}</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default function Comparisons({ examples }: { examples: Example[] }) {
  const query = useComparisonQuery();
  const exampleName = selected(
    examples.map((e) => e.name),
    query.example,
    'basic',
  );
  const example = examples.find((e) => e.name === exampleName) ?? examples[0];
  const description = React.useRef<HTMLParagraphElement>(null);
  React.useEffect(() => {
    if (
      new URLSearchParams(window.location.search).has('example') &&
      !window.location.hash
    )
      description.current?.scrollIntoView();
  }, []);

  return (
    <div>
      <div className='mb-4 mt-4 flex flex-col items-center'>
        <h2>Which diagramming tool is right for you?</h2>
        <p className='mt-4 text-steel-800'>
          Choose an example to compare its source and output side by side.
        </p>
      </div>
      <div className='mb-8 rounded-md bg-steel-50 p-4'>
        <div id='choices'>
          <h3 className='mb-2 text-left text-lg'>Diagram basics</h3>
          <div className='grid grid-cols-3 gap-2 mobile:grid-cols-4'>
            {examples
              .filter((e) => !e.source)
              .map((e) => (
                <button
                  key={e.name}
                  type='button'
                  aria-pressed={e.name === example.name}
                  className={
                    'h-12 rounded-md font-primary-medium ' +
                    (e.name === example.name
                      ? 'border border-blue-300 bg-white text-steel-900'
                      : 'cursor-pointer bg-steel-100 text-steel-550')
                  }
                  onClick={() => changeComparison({ example: e.name })}
                >
                  {exampleTitle(e)}
                </button>
              ))}
          </div>
          <h3 className='mb-2 mt-5 text-left text-lg'>Real projects</h3>
          <div className='grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5'>
            {examples
              .filter((e) => e.source)
              .map((e) => (
                <button
                  key={e.name}
                  type='button'
                  aria-pressed={e.name === example.name}
                  aria-label={exampleTitle(e)}
                  onClick={() => changeComparison({ example: e.name })}
                  className={
                    'min-w-0 cursor-pointer rounded-md border bg-white p-2 text-left hover:border-blue-300 ' +
                    (e.name === example.name
                      ? 'border-blue-600 ring-1 ring-blue-600'
                      : 'border-steel-200')
                  }
                >
                  <img
                    alt=''
                    width='160'
                    height='76'
                    loading='lazy'
                    className='h-20 w-full object-contain'
                    src={getImage(e.render.d2.tala)}
                  />
                  <span className='mt-1 block font-primary-medium text-steel-900'>
                    {exampleTitle(e)}
                  </span>
                </button>
              ))}
          </div>
        </div>
        <p
          id='description'
          ref={description}
          className='mt-4 scroll-mt-4 text-left text-steel-800'
        >
          <strong>{exampleTitle(example)}</strong> · {example.description}
        </p>
        {example.source && (
          <div className='mt-2 text-left text-sm text-steel-800' id='project-source'>
            <p>{example.source.adaptation}</p>
            <p className='mt-1'>
              From{' '}
              <a
                href={example.source.url}
                target='_blank'
                rel='noreferrer'
                className='text-blue-600 underline'
              >
                {example.source.project}
              </a>{' '}
              ·{' '}
              <a
                href={example.source.notice}
                target='_blank'
                rel='noreferrer'
                className='text-blue-600 underline'
              >
                {example.source.license}
              </a>
            </p>
            <div className='mt-3 flex flex-wrap gap-x-4 gap-y-2'>
              <a
                href={getImage(example.source.fullImage)}
                target='_blank'
                rel='noreferrer'
                className='font-primary-medium text-blue-600 underline'
              >
                View complete diagram
              </a>
              <a
                href={example.source.playground}
                target='_blank'
                rel='noreferrer'
                className='font-primary-medium text-blue-600 underline'
              >
                Edit complete diagram in D2 Playground
              </a>
            </div>
          </div>
        )}
      </div>
      <div id='comparisons' className='mb-16 grid grid-cols-1 gap-6 sm:grid-cols-2'>
        {['a', 'b'].map((side, i) => {
          const lang = selected(LangNames, query[side], LangNames[i]);
          const layoutKey = 'layout_' + side;
          return (
            <Comparison
              key={side + example.name + lang}
              example={example}
              lang={lang}
              index={i + 1}
              requestedLayout={query[layoutKey]}
              setLayout={(value) => changeComparison({ [layoutKey]: value })}
              setLang={(value) =>
                changeComparison({ [side]: value, [layoutKey]: undefined })
              }
            />
          );
        })}
      </div>
    </div>
  );
}

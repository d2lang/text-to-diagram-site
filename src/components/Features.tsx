import classnames from 'clsx';
import React from 'react';

import LanguageDropdown from '@/components/LanguageDropdown';
import UnderlineLink from '@/components/links/UnderlineLink';

import {
  LangNames,
  D2_LANG,
  MERMAID_LANG,
  GRAPHVIZ_LANG,
  PLANTUML_LANG,
} from '@/constant/langs';

import versions from '@/constant/renderers.json';

import CheckIcon from '~/svg/checkcircle.svg';
import XIcon from '~/svg/x.svg';

type Feature = {
  title: string;
  description: string;
  value: Record<string, React.ReactNode>;
};

function reference(label: string, href: string) {
  return <UnderlineLink href={href}>{label}</UnderlineLink>;
}

const nightly = versions.d2js.includes('-nightly.');

const features: Feature[] = [
  {
    title: 'Renderer version',
    description: 'The tools used to generate the examples on this site.',
    value: {
      [D2_LANG]: reference(
        `D2 ${versions.d2} (D2.js ${nightly ? 'nightly' : versions.d2js})`,
        nightly
          ? `https://github.com/d2lang/d2/commit/${versions.d2}`
          : `https://d2lang.com/releases/${versions.d2}/#d2js`,
      ),
      [MERMAID_LANG]: reference(
        `${versions.mermaid} (CLI ${versions.mermaidCli})`,
        `https://github.com/mermaid-js/mermaid/releases/tag/mermaid%40${versions.mermaid}`,
      ),
      [GRAPHVIZ_LANG]: reference(
        versions.graphviz,
        `https://gitlab.com/graphviz/graphviz/-/releases/${versions.graphviz}`,
      ),
      [PLANTUML_LANG]: reference(
        versions.plantuml,
        `https://github.com/plantuml/plantuml/releases/tag/v${versions.plantuml}`,
      ),
    },
  },
  {
    title: 'Open-source license',
    description: 'The license for the diagramming software.',
    value: {
      [D2_LANG]: reference(
        'MPL 2.0',
        'https://github.com/d2lang/d2/blob/master/LICENSE.txt',
      ),
      [MERMAID_LANG]: reference(
        'MIT',
        'https://github.com/mermaid-js/mermaid/blob/develop/LICENSE',
      ),
      [GRAPHVIZ_LANG]: reference('EPL 2.0', 'https://graphviz.org/license/'),
      [PLANTUML_LANG]: reference(
        'GPL and alternative builds, including MIT',
        'https://plantuml.com/download',
      ),
    },
  },
  {
    title: 'Command line',
    description: 'What runs locally to turn source text into an SVG.',
    value: {
      [D2_LANG]: 'Native d2 binary or d2-svg on Node.js',
      [MERMAID_LANG]: 'mmdc on Node.js with a headless browser',
      [GRAPHVIZ_LANG]: 'Native dot, neato and other layout commands',
      [PLANTUML_LANG]: 'PlantUML JAR on Java',
    },
  },
  {
    title: 'Container edges',
    description: 'Connect an edge to a group as a whole.',
    value: {
      [D2_LANG]: true,
      [MERMAID_LANG]: reference(
        'Edges to flowchart subgraphs',
        'https://mermaid.js.org/syntax/flowchart.html#subgraphs',
      ),
      [GRAPHVIZ_LANG]: reference(
        'dot clips node edges to cluster boundaries',
        'https://graphviz.org/docs/attrs/compound/',
      ),
      [PLANTUML_LANG]: true,
    },
  },
  {
    title: 'Editor support',
    description: 'Examples of editor integrations for writing and previewing diagrams.',
    value: {
      [D2_LANG]: (
        <span>
          {reference(
            'Official VS Code extension',
            'https://marketplace.visualstudio.com/items?itemName=d2lang.d2lang',
          )}
          {' and '}
          {reference('Vim plugin', 'https://github.com/d2lang/d2-vim')}
        </span>
      ),
      [MERMAID_LANG]: reference(
        'VS Code and other integrations',
        'https://mermaid.js.org/ecosystem/integrations-community.html',
      ),
      [GRAPHVIZ_LANG]: reference(
        'Graphviz Interactive Preview for VS Code',
        'https://marketplace.visualstudio.com/items?itemName=tintinweb.graphviz-interactive-preview',
      ),
      [PLANTUML_LANG]: reference(
        'PlantUML for VS Code',
        'https://marketplace.visualstudio.com/items?itemName=jebbs.plantuml',
      ),
    },
  },
  {
    title: 'Diagram styles',
    description: 'How to change the colors and appearance of a whole diagram.',
    value: {
      [D2_LANG]: reference(
        'Built-in themes and style classes',
        'https://d2lang.com/tour/themes/',
      ),
      [MERMAID_LANG]: reference(
        'Built-in themes and theme variables',
        'https://mermaid.js.org/config/theming.html',
      ),
      [GRAPHVIZ_LANG]: reference(
        'Graph, node and edge attributes',
        'https://graphviz.org/doc/info/attrs.html',
      ),
      [PLANTUML_LANG]: reference(
        'Built-in and custom themes',
        'https://plantuml.com/theme',
      ),
    },
  },
  {
    title: 'Images and icons',
    description: 'Ways to put an image inside a diagram.',
    value: {
      [D2_LANG]: reference(
        'Image shapes and icons from files or URLs',
        'https://d2lang.com/tour/icons/',
      ),
      [MERMAID_LANG]: reference(
        'Image shapes and registered icon packs',
        'https://mermaid.js.org/syntax/flowchart.html#special-shapes-in-mermaid-flowcharts-v11-3-0',
      ),
      [GRAPHVIZ_LANG]: reference(
        'Local image files',
        'https://graphviz.org/docs/attrs/image/',
      ),
      [PLANTUML_LANG]: reference(
        'Sprites, icons and embedded images',
        'https://plantuml.com/creole',
      ),
    },
  },
  {
    title: 'Sequence diagrams',
    description: 'Dedicated syntax for participants and messages in time order.',
    value: {
      [D2_LANG]: true,
      [MERMAID_LANG]: true,
      [GRAPHVIZ_LANG]: false,
      [PLANTUML_LANG]: true,
    },
  },
  {
    title: 'Database diagrams',
    description: 'How to show tables, their fields and relationships.',
    value: {
      [D2_LANG]: 'SQL table shapes with column endpoints',
      [MERMAID_LANG]: 'Entity relationship diagrams',
      [GRAPHVIZ_LANG]: 'HTML-like table labels with ports',
      [PLANTUML_LANG]: 'Information Engineering diagrams',
    },
  },
  {
    title: 'Formatted text',
    description: 'Markup available inside a diagram label or text block.',
    value: {
      [D2_LANG]: 'Markdown blocks',
      [MERMAID_LANG]: 'Markdown strings with bold and italic text',
      [GRAPHVIZ_LANG]: 'HTML-like labels',
      [PLANTUML_LANG]: reference(
        'Creole markup and HTML-like tags',
        'https://plantuml.com/creole',
      ),
    },
  },
  {
    title: 'Code snippets',
    description: 'Built-in syntax highlighting for blocks of source code.',
    value: {
      [D2_LANG]: true,
      [MERMAID_LANG]: false,
      [GRAPHVIZ_LANG]: false,
      [PLANTUML_LANG]: false,
    },
  },
  {
    title: 'Math',
    description: 'Typeset formulas from LaTeX syntax.',
    value: {
      [D2_LANG]: true,
      [MERMAID_LANG]: reference(
        'KaTeX in supported diagram types',
        'https://mermaid.js.org/config/math.html',
      ),
      [GRAPHVIZ_LANG]: false,
      [PLANTUML_LANG]: reference('JLaTeXMath', 'https://plantuml.com/ascii-math'),
    },
  },
  {
    title: 'Accessible SVG',
    description: 'How authors provide text that identifies or describes a diagram.',
    value: {
      [D2_LANG]: reference(
        'Diagram title and description with ARIA labeling',
        'https://d2lang.com/releases/0.11.0/',
      ),
      [MERMAID_LANG]: reference(
        'Accessible title and description',
        'https://mermaid.js.org/config/accessibility.html',
      ),
      [GRAPHVIZ_LANG]: reference(
        'Object titles and tooltips',
        'https://graphviz.org/docs/attrs/tooltip/',
      ),
      [PLANTUML_LANG]: reference(
        'svgTitle and svgDesc options',
        'https://plantuml.com/svg',
      ),
    },
  },
  {
    title: 'GitHub Markdown',
    description: 'GitHub renders fenced code blocks without an extension.',
    value: {
      [D2_LANG]: false,
      [MERMAID_LANG]: reference(
        'Mermaid code blocks',
        'https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams',
      ),
      [GRAPHVIZ_LANG]: false,
      [PLANTUML_LANG]: false,
    },
  },
  {
    title: 'Source formatting',
    description: 'Tools that reformat diagram source.',
    value: {
      [D2_LANG]: reference('d2 fmt', 'https://d2lang.com/tour/man/'),
      [MERMAID_LANG]: reference(
        'mmdfmt (third party)',
        'https://github.com/mmd-toolkit/mmd-toolkit',
      ),
      [GRAPHVIZ_LANG]: reference(
        'dot -Tcanon',
        'https://graphviz.org/docs/outputs/canon/',
      ),
      [PLANTUML_LANG]: reference(
        'VS Code extension formatter',
        'https://github.com/qjebbs/vscode-plantuml',
      ),
    },
  },
  {
    title: 'Dark mode',
    description: 'How to produce a diagram for a dark background.',
    value: {
      [D2_LANG]: reference(
        'One SVG can follow system appearance',
        'https://d2lang.com/tour/themes/#dark-theme',
      ),
      [MERMAID_LANG]: reference(
        'Select a dark theme at render time',
        'https://mermaid.js.org/config/theming.html',
      ),
      [GRAPHVIZ_LANG]: 'Specify graph, node and edge colors',
      [PLANTUML_LANG]: 'Select dark mode at render time',
    },
  },
  {
    title: 'PDF export',
    description: 'PDF output from the command line.',
    value: {
      [D2_LANG]: true,
      [MERMAID_LANG]: true,
      [GRAPHVIZ_LANG]: reference(
        'With the Cairo renderer',
        'https://graphviz.org/docs/outputs/pdf/',
      ),
      [PLANTUML_LANG]: true,
    },
  },
];

const FeatureValue = (props: { value: React.ReactNode; className?: string }) => {
  let el;
  if (typeof props.value === 'boolean') {
    el = (
      <>
        <span className='sr-only'>{props.value ? 'Yes' : 'No'}</span>
        {props.value ? (
          <CheckIcon aria-hidden='true' className='h-8 w-8' />
        ) : (
          <XIcon aria-hidden='true' className='h-8 w-8' />
        )}
      </>
    );
  } else {
    el = <div className=''>{props.value}</div>;
  }
  return (
    <div
      className={classnames(
        'flex w-full items-center justify-center px-2',
        props.className,
      )}
    >
      {el}
    </div>
  );
};

const Features = () => {
  const [featureLanguage1, setFeatureLanguage1] = React.useState<
    (typeof LangNames)[number]
  >(LangNames[0]);
  const [featureLanguage2, setFeatureLanguage2] = React.useState<
    (typeof LangNames)[number]
  >(LangNames[1]);

  const renderFeature = (
    feature: Feature,
    language1: (typeof LangNames)[number],
    language2: (typeof LangNames)[number],
    isMobile?: boolean,
  ) => {
    if (isMobile) {
      return (
        <div
          className='flex w-full flex-col p-4 odd:bg-steel-100 even:bg-white'
          key={feature.title}
        >
          <h3 className='font-primary-medium text-lg'>{feature.title}</h3>
          <p className='mb-3 text-sm text-steel-800'>{feature.description}</p>
          <div className='relative flex items-stretch justify-center'>
            <FeatureValue
              className='border-r border-dashed border-steel-300'
              value={feature.value[language1]}
            />
            <FeatureValue value={feature.value[language2]} />
          </div>
        </div>
      );
    }

    return (
      <tr className='odd:bg-blue-25 even:bg-white' key={feature.title}>
        <th
          scope='row'
          className='rounded-l border-r border-dashed border-steel-300 p-4 text-left font-normal'
        >
          <span className='block font-primary-medium'>{feature.title}</span>
          <span className='text-sm text-steel-800'>{feature.description}</span>
        </th>
        <td className='border-r border-dashed border-steel-300 p-4'>
          <FeatureValue value={feature.value[language1]} />
        </td>
        <td className='rounded-r p-4'>
          <FeatureValue value={feature.value[language2]} />
        </td>
      </tr>
    );
  };

  const renderDesktop = () => {
    return (
      <table className='mb-16 hidden w-full mobile:table'>
        <thead>
          <tr>
            <th className='mr-2 border-r border-dashed border-steel-300 text-left font-primary-medium text-lg'>
              Features
            </th>
            <th className='w-40 border-r border-dashed border-steel-300 px-4 lg:w-64'>
              <LanguageDropdown
                className='w-40 lg:w-64'
                index={1}
                activeLang={featureLanguage1}
                setActive={setFeatureLanguage1}
              />
            </th>
            <th className='w-40 pl-4 lg:w-64'>
              <LanguageDropdown
                className='w-40 lg:w-64'
                index={2}
                activeLang={featureLanguage2}
                setActive={setFeatureLanguage2}
              />
            </th>
          </tr>
        </thead>
        <tbody>
          {features.map((feature) =>
            renderFeature(feature, featureLanguage1, featureLanguage2),
          )}
        </tbody>
        <tfoot>
          <tr>
            <td className='h-2 border-r border-dashed' />
            <td className='border-r border-dashed' />
            <td />
          </tr>
        </tfoot>
      </table>
    );
  };

  const renderMobile = () => {
    return (
      <div className='relative mb-8 flex w-full flex-col items-center mobile:hidden'>
        <div className='mb-3 font-primary-medium text-lg'>Features</div>
        <div className='mb-2 flex w-full gap-2'>
          <div className='w-1/2'>
            <LanguageDropdown
              className='w-full'
              index={1}
              activeLang={featureLanguage1}
              setActive={setFeatureLanguage1}
            />
          </div>
          <div className='w-1/2'>
            <LanguageDropdown
              className='w-full'
              index={2}
              activeLang={featureLanguage2}
              setActive={setFeatureLanguage2}
            />
          </div>
        </div>
        {features.map((feature) =>
          renderFeature(feature, featureLanguage1, featureLanguage2, true),
        )}
      </div>
    );
  };

  return (
    <div id='features'>
      {renderMobile()}
      {renderDesktop()}
    </div>
  );
};

export default Features;

import { useState } from 'react';

import UnderlineLink from '@/components/links/UnderlineLink';
import versions from '@/constant/renderers.json';

import Down from '~/svg/down.svg';
import Up from '~/svg/up.svg';

const Collapsible = (props: {
  question: string;
  answer: string;
  id: string;
  link?: { text: string; href: string };
  isOpen: boolean;
  onClick: () => void;
}) => {
  return (
    <div className='flex flex-col overflow-hidden bg-white first:rounded-t-lg last:rounded-b-lg'>
      <button
        type='button'
        aria-expanded={props.isOpen}
        aria-controls={props.id}
        className='flex w-full cursor-pointer items-center justify-start pl-4 text-left'
        onClick={props.onClick}
      >
        {props.isOpen ? <Up className='text-3xl' /> : <Down className='text-3xl' />}
        <span className='px-4 py-4 font-primary-medium sm:px-8 sm:py-6'>
          {props.question}
        </span>
      </button>
      <div hidden={!props.isOpen} id={props.id} className='bg-steel-50 p-4 sm:p-8'>
        <p>{props.answer}</p>
        {props.link && (
          <p className='mt-2'>
            <UnderlineLink href={props.link.href}>{props.link.text}</UnderlineLink>
          </p>
        )}
      </div>
    </div>
  );
};

const lastUpdated = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
}).format(new Date(versions.lastUpdated));

const items = [
  {
    question: 'Which versions are compared here?',
    answer: `The examples were refreshed on ${lastUpdated} with D2 ${versions.d2} via D2.js ${versions.d2js}, Mermaid ${versions.mermaid} via Mermaid CLI ${versions.mermaidCli}, Graphviz ${versions.graphviz} and PlantUML ${versions.plantuml}.`,
  },
  {
    question: 'Where do the diagrams come from?',
    answer:
      'Each column shows the source used to generate the SVG below it. The examples keep the default appearance unless the subject calls for styling. Where several layouts are available, the layout selector lets you compare their results. Fonts and image sizes can differ across systems.',
    link: {
      text: 'Browse the example sources.',
      href: 'https://github.com/d2lang/text-to-diagram-site/tree/master/src/examples',
    },
  },
  {
    question: 'Can I edit a diagram here?',
    answer:
      'Choose Edit D2 to render changes in your browser with D2.js. Try TALA, Dagre and ELK on the same input. To edit a Mermaid, Graphviz or PlantUML example, copy its source and open the linked playground.',
    link: { text: 'Read the D2.js guide.', href: 'https://d2lang.com/tour/d2js/' },
  },
  {
    question: 'How is the source highlighted?',
    answer:
      'The code samples use language-specific TextMate grammars. The colors help you read the source and have no effect on the rendered diagram.',
  },
  {
    question: 'Who maintains the comparison?',
    answer:
      'Terrastruct originally created both this site and D2. The independent D2 project now maintains the comparison and is fiscally sponsored by Hack Club. D2 appears first. Corrections and examples from users of all four tools are welcome.',
    link: {
      text: 'Visit the project on GitHub.',
      href: 'https://github.com/d2lang/text-to-diagram-site',
    },
  },
  {
    question: 'How can I suggest a correction or another language?',
    answer:
      'Open an issue or pull request with a source example and the renderer version. For a feature claim, a link to the language documentation helps us check it. To add a language, include examples that readers can compare side by side.',
    link: {
      text: 'See the contribution guide.',
      href: 'https://github.com/d2lang/text-to-diagram-site#contributing',
    },
  },
];

export default function FAQ() {
  const [openQuestion, setOpenQuestion] = useState<number>(-1);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.link ? `${item.answer} ${item.link.text}` : item.answer,
      },
    })),
  };

  return (
    <div className='px-4'>
      <div className='w-full'>
        <div className='my-8 flex w-full flex-col items-center sm:my-12'>
          <h2 className='font-primary-bold text-2xl text-white sm:text-4xl' id='faq'>
            Frequently asked questions
          </h2>
        </div>
      </div>
      <div className='layout w-full pb-16'>
        <div className='w-full divide-y divide-steel-200 rounded-lg border border-steel-200'>
          {items.map((item, i) => (
            <Collapsible
              key={item.question}
              question={item.question}
              id={`faq-answer-${i}`}
              link={item.link}
              answer={item.answer}
              onClick={() => {
                if (openQuestion === i) {
                  setOpenQuestion(-1);
                } else {
                  setOpenQuestion(i);
                }
              }}
              isOpen={openQuestion === i}
            />
          ))}
        </div>
      </div>

      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

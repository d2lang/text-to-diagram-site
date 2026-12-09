import { useState } from 'react';

const playgrounds: Record<string, string> = {
  d2: 'https://play.d2lang.com/',
  mermaid: 'https://mermaid.live/',
  graphviz: 'https://dreampuf.github.io/GraphvizOnline/',
  plantuml: 'https://www.plantuml.com/plantuml/uml/',
};

export default function SourceActions({
  language,
  source,
  onEdit,
}: {
  language: string;
  source: string;
  onEdit: () => void;
}) {
  const [notice, setNotice] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setNotice('Copied');
    } catch {
      setNotice('Select the source above and copy it manually.');
    }
  }
  return (
    <div className='mt-3 flex flex-wrap items-center gap-3 text-sm'>
      {language === 'd2' && (
        <button
          type='button'
          className='rounded border border-blue-300 px-3 py-1 text-blue-600'
          onClick={onEdit}
        >
          Edit D2
        </button>
      )}
      <button type='button' className='text-blue-600 underline' onClick={copy}>
        Copy source
      </button>
      <a
        className='text-blue-600 underline'
        href={playgrounds[language]}
        target='_blank'
        rel='noreferrer'
      >
        Open playground
      </a>
      <span role='status'>{notice}</span>
    </div>
  );
}

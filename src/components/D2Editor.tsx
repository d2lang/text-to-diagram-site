import type { D2 } from '@d2lang/d2';
import { useEffect, useRef, useState } from 'react';

function isLayout(layout: string): layout is 'dagre' | 'elk' | 'tala' {
  return layout === 'dagre' || layout === 'elk' || layout === 'tala';
}

type Preview = { layout: string; source: string } & (
  { url: string; error?: never } | { error: string; url?: never }
);

export default function D2Editor({
  initialSource,
  assets,
  layout,
  onClose,
}: {
  initialSource: string;
  assets?: Record<string, string>;
  layout: string;
  onClose: () => void;
}) {
  const [source, setSource] = useState(initialSource);
  const [submitted, setSubmitted] = useState(initialSource);
  const [result, setPreview] = useState<Preview>();
  const preview =
    result?.layout === layout && result.source === submitted ? result : undefined;
  const compiler = useRef<Promise<D2> | null>(null);

  useEffect(() => {
    // Keep the SDK and its WebAssembly off the initial page. Both come from this site.
    const instance = import('@d2lang/d2').then(({ D2 }) => new D2());
    compiler.current = instance;
    return () => {
      compiler.current = null;
      void instance.then((d2) => d2.dispose()).catch(() => {});
    };
  }, []);

  useEffect(() => {
    let current = true;
    let url: string | undefined;
    async function render() {
      try {
        const d2 = await compiler.current;
        if (!current || !d2 || !isLayout(layout)) return;
        const output = await d2.renderSVG(submitted, { layout });
        // SVGs displayed as images cannot load external files. Embed the example's
        // checked-in icons without issuing requests to third-party servers.
        const svg = output.replace(
          /(\b(?:xlink:)?href=")(https?:[^"]+)"/g,
          (attribute, prefix: string, href: string) =>
            assets?.[href] ? prefix + assets[href] + '"' : attribute,
        );

        if (!current) return;
        // Display edited SVG as an image. Its markup never enters the page DOM.
        url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        setPreview({ layout, source: submitted, url });
      } catch (error) {
        if (current)
          setPreview({
            layout,
            source: submitted,
            error: error instanceof Error ? error.message : String(error),
          });
      }
    }
    void render();
    return () => {
      current = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [layout, submitted, assets]);

  return (
    <>
      <div className='min-w-0 border-b border-steel-200 p-4'>
        <label className='block font-primary-medium'>
          D2 source
          <textarea
            value={source}
            onChange={(event) => setSource(event.target.value)}
            spellCheck={false}
            className='mt-1 block w-full rounded border border-steel-300 p-2 font-mono text-sm'
            rows={Math.max(5, Math.min(14, source.split('\n').length))}
          />
        </label>
        <div className='mt-2 flex flex-wrap items-center gap-3'>
          <button
            type='button'
            className='rounded bg-blue-600 px-3 py-1 text-white'
            onClick={() => setSubmitted(source)}
          >
            Render
          </button>
          <button type='button' className='text-blue-600 underline' onClick={onClose}>
            Back to example
          </button>
        </div>
        <p className='mt-2 text-sm text-steel-550'>
          Edits run in this browser and are discarded when you leave the example.
        </p>
      </div>
      <div
        className='flex min-w-0 items-center justify-center p-4 text-center'
        aria-live='polite'
        aria-busy={!preview}
      >
        {preview?.url ? (
          <img
            src={preview.url}
            alt={`Edited D2 diagram using ${layout}`}
            className='w-full'
          />
        ) : preview?.error ? (
          <pre role='alert' className='w-full whitespace-pre-wrap text-left'>
            {preview.error}
          </pre>
        ) : (
          <span>Rendering diagram…</span>
        )}
      </div>
    </>
  );
}

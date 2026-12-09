import { useEffect, useState } from 'react';

export default function CodeBlock({
  html,
  children,
}: {
  html?: string;
  children?: string;
}) {
  const [loaded, setLoaded] = useState<{ url: string; html: string }>();
  const url = html?.startsWith('/highlight/') ? html : undefined;
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    async function load(path: string) {
      try {
        const res = await fetch(path, { signal: controller.signal });
        if (res.ok) {
          const markup = await res.json();
          if (typeof markup === 'string' && !controller.signal.aborted) {
            setLoaded({ url: path, html: markup });
          }
        }
      } catch {
        // The comparison remains readable from the embedded plain source offline.
      }
    }
    void load(url);
    return () => controller.abort();
  }, [url]);

  // Only build-time Shiki output is used as HTML. The live editor cannot write here.
  const markup = url ? (loaded?.url === url ? loaded.html : '') : html;
  return markup ? (
    <div className='highlighted-code' dangerouslySetInnerHTML={{ __html: markup }} />
  ) : (
    <pre>{children}</pre>
  );
}

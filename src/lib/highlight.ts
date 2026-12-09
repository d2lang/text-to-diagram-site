// This module is only imported by getStaticProps. Code is highlighted once during
// the export, so browsers need neither TextMate grammars nor a WebAssembly runtime.
import { createHighlighterCore, type LanguageRegistration } from 'shiki/core';
import { createOnigurumaEngine } from 'shiki/engine/oniguruma';
import mermaid from '@shikijs/langs/mermaid';
import javascript from '@shikijs/langs/javascript';
import shell from '@shikijs/langs/shellscript';
import go from '@shikijs/langs/go';

import d2 from '@/extensions/d2-vscode/syntaxes/d2.tmLanguage.json';
import markdown from '@/extensions/d2-vscode/syntaxes/markdown.tmLanguage.json';
import theme from '@/extensions/d2-vscode/themes/light-color-theme.json';
import graphviz from '@/extensions/graphviz-vscode/syntaxes/dot.tmLanguage.json';
import plantuml from '@/extensions/vscode-plantuml/syntaxes/plantuml.tmLanguage.json';

export async function makeHighlighter() {
  const highlighter = await createHighlighterCore({
    langs: [
      ...mermaid,
      ...javascript,
      ...shell,
      ...go,
      markdown as LanguageRegistration,
      d2 as LanguageRegistration,
      { ...graphviz, name: 'graphviz', repository: {} } as LanguageRegistration,
      { ...plantuml, name: 'plantuml' } as unknown as LanguageRegistration,
    ],
    themes: [{ ...theme, type: 'light' }],
    engine: createOnigurumaEngine(import('shiki/wasm')),
  });
  return {
    highlight(source: string, lang: string) {
      return highlighter.codeToHtml(source.trimEnd(), { lang, theme: theme.name });
    },
    dispose: () => highlighter.dispose(),
  };
}

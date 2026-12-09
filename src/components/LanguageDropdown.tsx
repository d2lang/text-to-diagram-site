import classnames from 'clsx';
import React from 'react';

import { LangNames } from '@/constant/langs';

import GraphvizLogo from '~/images/graphviz.png';
import MermaidLogo from '~/images/mermaid.png';
import PlantUMLLogo from '~/images/plantuml.png';
import D2Logo from '~/svg/d2.svg';

type LanguageDropdownProps = {
  activeLang: string;
  setActive: (name: string) => void;
  index: number;
  className?: string;
};

export default function LanguageDropdown(props: LanguageDropdownProps) {
  const label = props.index === 1 ? 'First language' : 'Second language';
  return (
    <label
      className={classnames(
        'relative my-2 block min-w-0 grow rounded-md border border-steel-200 bg-white px-3 py-1 text-left text-steel-900 focus-within:outline-2',
        props.className,
      )}
    >
      <span className='block text-xs text-steel-550'>{label}</span>
      <span className='flex items-center gap-2 font-primary-medium' aria-hidden='true'>
        {getLogo(props.activeLang)} {getCanonicalName(props.activeLang)}
        <span className='ml-auto text-steel-550'>▾</span>
      </span>
      <select
        aria-label={label}
        value={props.activeLang}
        onChange={(event) => props.setActive(event.target.value)}
        className='absolute inset-0 h-full w-full cursor-pointer opacity-0'
      >
        {LangNames.map((lang) => (
          <option key={lang} value={lang}>
            {getCanonicalName(lang)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function getCanonicalName(name: string) {
  switch (name) {
    case 'd2':
      return 'D2';
    case 'plantuml':
      return 'PlantUML';
    case 'mermaid':
      return 'Mermaid';
    case 'graphviz':
      return 'Graphviz';
  }
  return 'Unknown';
}

export function getLogo(name: string, isLarge?: boolean) {
  const pngClassName = isLarge ? 'h-8 w-8' : 'h-5 w-5';
  switch (name) {
    case 'd2':
      return <D2Logo className={isLarge ? 'text-3xl' : 'text-xl'} />;
    case 'plantuml':
      return <img src={PlantUMLLogo.src} className={pngClassName} alt='' />;
    case 'mermaid':
      return <img src={MermaidLogo.src} className={pngClassName} alt='' />;
    case 'graphviz':
      return <img src={GraphvizLogo.src} className={pngClassName} alt='' />;
  }
  return 'Unknown';
}

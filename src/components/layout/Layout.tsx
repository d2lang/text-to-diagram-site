import type { ReactNode } from 'react';

import Github from '~/svg/github.svg';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className='layout flex h-16 items-center justify-between'>
        <a
          href='https://d2lang.com'
          className='ml-4 flex items-center gap-2 font-primary-bold text-lg text-steel-900 hover:text-blue-600'
          aria-label='D2 project'
        >
          <img src='/svg/d2.svg' alt='' className='h-8 w-8' />
          <span>D2</span>
        </a>
        <a
          href='https://github.com/d2lang/text-to-diagram-site'
          target='_blank'
          rel='noreferrer'
          className='mr-4 flex h-8 items-center gap-1 rounded border border-blue-600 bg-white px-4 text-blue-600 hover:bg-steel-100'
        >
          <Github aria-hidden='true' />
          Contribute
        </a>
      </header>
      <div className='h-[4px] w-screen bg-header-gradient' />
      {children}
    </>
  );
}

import type { ReactNode } from 'react'
import { href } from '../app/router'

/** Page frame: large serif title, optional action, content. Without a title it starts flush (Today, under its Hero). */
export function Screen({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <main className={`mx-auto w-full max-w-2xl px-5 pb-32 md:px-10 md:pb-12 ${title ? 'pt-6 md:pt-12' : 'md:pt-10'}`}>
      {title && (
      <header className="glass mb-6 flex items-end justify-between gap-4 rounded-sheet px-5 py-4">
        <h1 className="font-display text-3xl font-normal tracking-tight">{title}</h1>
        {action}
      </header>
      )}
      {children}
    </main>
  )
}

/** Quiet surface for grouping content. */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`glass rounded-card p-4 ${className}`}>{children}</section>
}

export function Placeholder({ phase }: { phase: string }) {
  return <p className="text-ink-muted">Arrives in {phase}.</p>
}

/** Titled glass block with an optional link on the right (Today's cards). */
export function Section({ title, link, children }: { title: string; link?: [string, string]; children: ReactNode }) {
  return (
    <section className="glass mt-6 rounded-sheet p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-xl">{title}</h2>
        {link && <a href={href(link[0])} className="min-h-11 content-center text-sm text-ink-muted underline-offset-4 hover:underline">{link[1]}</a>}
      </div>
      {children}
    </section>
  )
}

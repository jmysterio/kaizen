import { Component, type ReactNode } from 'react'
import { href } from '../app/router'
import { dismissFailure, logError, useFailure } from '../data/diagnostics'
import { primary, quiet } from './styles'

/** A page that crashes shows this instead of a blank screen; the tabs keep working, so Settings stays reachable. */
export class PageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch(error: Error) {
    void logError(error.message)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="mx-auto w-full max-w-2xl px-5 pt-6 md:px-10 md:pt-12">
        <section role="alert" className="glass rounded-sheet p-5">
          <h1 className="font-display text-2xl">This page hit a problem</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Your saved data is still on this device. Make a backup in Settings, then try reloading. The error is listed
            under Settings, Diagnostics.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={href('settings')} className={`${primary} inline-flex items-center`}>Settings</a>
            <button className={quiet} onClick={() => location.reload()}>Reload</button>
          </div>
        </section>
      </main>
    )
  }
}

/** Says when something you did failed out of sight, such as a save the device refused. */
export function FailureNotice() {
  const message = useFailure()
  if (!message) return null
  return (
    <div role="alert" className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-lg items-center gap-3 rounded-card bg-surface-raised p-3 text-sm shadow-soft md:bottom-6">
      <p className="min-w-0 flex-1">Something didn’t work, so your last change may not be saved. {message}</p>
      <button className={quiet} onClick={dismissFailure}>Dismiss</button>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { currentRoute } from '../../app/router'
import { useTheme } from '../../app/theme'
import { defaultPhoto } from '../../data/repos/photos'
import { AFFIRMATIONS, nextAffirmation, readMs } from './content'

/** Coming back after this long counts as opening the app again. */
const AWAY_MS = 30 * 60_000
const FADE_MS = 500
const onSettings = () => currentRoute() === 'settings'

/** One affirmation when the app opens or returns after 30 minutes. Never over Settings, where restores happen. */
export function Splash() {
  const [shown, setShown] = useState<number | null>(() => (onSettings() ? null : nextAffirmation()))
  const [leaving, setLeaving] = useState(false)
  // Always one of the bundled watercolors (today's for this theme), even when the owner set their own background.
  const photo = defaultPhoto(useTheme())

  useEffect(() => {
    let hiddenAt = 0
    const change = () => {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt >= AWAY_MS && !onSettings()) {
        setLeaving(false)
        setShown(nextAffirmation())
      }
    }
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])

  useEffect(() => {
    if (shown === null) return
    const ms = readMs(AFFIRMATIONS[shown]) + 1000 // reading starts once the first word has inked in
    // Two timers, not transitionend: with reduced motion there is no transition, and it must still go away.
    const fade = setTimeout(() => setLeaving(true), ms)
    const gone = setTimeout(() => setShown(null), ms + FADE_MS)
    return () => (clearTimeout(fade), clearTimeout(gone))
  }, [shown])

  if (shown === null) return null
  const words = AFFIRMATIONS[shown].split(' ')
  return (
    <button
      autoFocus
      onClick={() => setShown(null)}
      className={`fixed inset-0 z-50 flex flex-col items-center overflow-hidden bg-canvas px-8 text-center transition-opacity duration-500 starting:opacity-0 motion-reduce:transition-none ${leaving ? 'pointer-events-none opacity-0' : ''}`}
    >
      <img src={photo} alt="" className="animate-drift absolute inset-0 size-full object-cover" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
      {/* No panel: the words sit in a patch of mist in the painting's open sky, inked like the brushwork (multiply on light paper). */}
      <span className="relative mt-[calc(env(safe-area-inset-top)+14vh)] block max-w-md">
        <span aria-hidden className="absolute -inset-x-20 -inset-y-20 bg-[radial-gradient(closest-side,var(--color-canvas)_35%,transparent)]" />
        <span className="relative block font-display text-2xl leading-snug text-ink mix-blend-multiply [text-shadow:0_0_14px_var(--color-canvas),0_0_3px_var(--color-canvas)] in-data-[theme=evening]:mix-blend-normal md:text-3xl">
          {words.map((w, i) => (
            <span key={i}>
              <span className="animate-ink inline-block" style={{ animationDelay: `${300 + i * 90}ms` }}>{w}</span>{' '}
            </span>
          ))}
        </span>
      </span>
      <span className="animate-ink absolute bottom-[calc(env(safe-area-inset-bottom)+2.5rem)] rounded-full bg-canvas/70 px-4 py-1 text-sm text-ink" style={{ animationDelay: `${600 + words.length * 90}ms` }}>
        Tap to continue
      </span>
    </button>
  )
}

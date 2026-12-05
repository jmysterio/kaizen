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
    const ms = readMs(AFFIRMATIONS[shown])
    // Two timers, not transitionend: with reduced motion there is no transition, and it must still go away.
    const fade = setTimeout(() => setLeaving(true), ms)
    const gone = setTimeout(() => setShown(null), ms + FADE_MS)
    return () => (clearTimeout(fade), clearTimeout(gone))
  }, [shown])

  if (shown === null) return null
  return (
    <button
      autoFocus
      onClick={() => setShown(null)}
      className={`fixed inset-0 z-50 isolate flex flex-col items-center justify-center bg-canvas px-6 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-center transition-opacity duration-500 starting:opacity-0 motion-reduce:transition-none ${leaving ? 'pointer-events-none opacity-0' : ''}`}
    >
      <img src={photo} alt="" className="absolute inset-0 -z-10 size-full object-cover" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
      <span className="glass block max-w-md rounded-sheet px-6 py-8">
        <span className="block font-display text-2xl leading-snug text-ink md:text-3xl">{AFFIRMATIONS[shown]}</span>
        <span className="mt-6 block text-sm text-ink-muted">Tap to continue</span>
      </span>
    </button>
  )
}

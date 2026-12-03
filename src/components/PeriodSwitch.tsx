import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

/** A year or week with previous/next arrows (Year page, Goals, Weekly Review). `children` sit under the label. */
export function PeriodSwitch({ label, unit, step, atEnd = false, className = '', children }: {
  label: string
  unit: 'year' | 'week'
  step: (n: -1 | 1) => void
  /** No "next": the period is the current one, and the future has nothing to review. */
  atEnd?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={`glass flex items-center justify-between rounded-card px-1 ${className}`}>
      <button aria-label={`Previous ${unit}`} className="grid size-11 shrink-0 place-items-center" onClick={() => step(-1)}>
        <ChevronLeft size={22} strokeWidth={1.75} aria-hidden />
      </button>
      <div className="py-1 text-center">
        <h2 className={`text-balance font-display ${unit === 'week' ? 'text-xl' : 'text-2xl'}`}>{label}</h2>
        {children}
      </div>
      <button aria-label={`Next ${unit}`} className="grid size-11 shrink-0 place-items-center disabled:opacity-30" disabled={atEnd} onClick={() => step(1)}>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  )
}

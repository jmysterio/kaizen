import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

/** The year with previous/next arrows (Year page, Goals). `children` sit under the year, e.g. a legend. */
export function YearSwitch({ year, change, className = '', children }: {
  year: number
  change: (year: number) => void
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={`glass flex items-center justify-between rounded-card px-1 ${className}`}>
      <button aria-label="Previous year" className="grid size-11 place-items-center" onClick={() => change(year - 1)}>
        <ChevronLeft size={22} strokeWidth={1.75} aria-hidden />
      </button>
      <div className="py-1 text-center">
        <h2 className="font-display text-2xl">{year}</h2>
        {children}
      </div>
      <button aria-label="Next year" className="grid size-11 place-items-center" onClick={() => change(year + 1)}>
        <ChevronRight size={22} strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  )
}

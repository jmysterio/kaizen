import type { ComponentProps } from 'react'
import type { Goal } from '../../data/types'

/** Pick an active goal, or none. A finished goal still shows while it's the current choice. Hidden when there's nothing to pick. */
export function GoalSelect({ goals, value, ...props }: Omit<ComponentProps<'select'>, 'value'> & { goals: Goal[]; value?: string }) {
  const options = goals.filter((g) => g.status === 'active' || g.id === value)
  if (!options.length) return null
  return (
    <select {...props} value={value ?? ''}>
      <option value="">No goal</option>
      {options.map((g) => <option key={g.id} value={g.id}>Toward: {g.title}</option>)}
    </select>
  )
}

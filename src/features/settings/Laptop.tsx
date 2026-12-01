import { useState } from 'react'
import { Card } from '../../components/Screen'
import { primary } from '../../components/styles'
import { checkLaptop, laptopAddress, type LaptopCheck } from '../../data/laptop'
import { setSetting, useSetting } from '../../data/repos/settings'

/** Step 1 of sending copies to the laptop: prove the phone can reach it. No journal data is sent. */
export function Laptop() {
  const saved = useSetting('laptopAddress', '')
  const [typed, setTyped] = useState<string>()
  const [result, setResult] = useState<LaptopCheck>()
  const [busy, setBusy] = useState(false)
  const value = typed ?? saved

  const check = async () => {
    setBusy(true)
    setResult(undefined)
    const address = laptopAddress(value)
    if (address) {
      await setSetting('laptopAddress', address)
      setTyped(undefined)
    }
    setResult(await checkLaptop(value))
    setBusy(false)
  }

  return (
    <Card>
      <h2 className="font-medium">Laptop</h2>
      <p className="mb-4 mt-1 text-sm text-ink-muted">
        Tests the private connection to your laptop. No journal data is sent.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void check()
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm text-ink-muted">Laptop address</span>
          <input
            className="min-h-11 w-full rounded-card border border-line bg-canvas px-3 text-base placeholder:text-ink-muted focus:border-ink-muted focus:outline-none"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="laptop.tail1234.ts.net"
            value={value}
            onChange={(e) => setTyped(e.target.value)}
          />
        </label>
        <button className={`${primary} mt-3`} disabled={busy}>{busy ? 'Checking…' : 'Check connection'}</button>
      </form>
      {result && <p role="status" className="mt-3 text-sm">{result.ok ? '✓ ' : ''}{result.message}</p>}
    </Card>
  )
}

import { useState } from 'react'
import { SyncStatus } from '../../components/SyncStatus'
import { Card } from '../../components/Screen'
import { primary, quiet } from '../../components/styles'
import { checkLaptop, laptopAddress, savedAddress, saveAddress, type LaptopCheck } from '../../data/laptop'
import { syncNow, useLaptopSync } from '../../data/laptopSync'

/** Where copies go, whether they arrived, and how to send one now. */
export function Laptop() {
  const [value, setValue] = useState(savedAddress)
  const [result, setResult] = useState<LaptopCheck>()
  const [busy, setBusy] = useState(false)
  const sync = useLaptopSync()

  const check = async () => {
    setBusy(true)
    setResult(undefined)
    const address = laptopAddress(value)
    if (address) {
      saveAddress(address)
      setValue(address)
    }
    setResult(await checkLaptop(value))
    setBusy(false)
    await syncNow()
  }

  const turnOff = () => {
    saveAddress('')
    setValue('')
    setResult(undefined)
    void syncNow()
  }

  return (
    <Card>
      <h2 className="font-medium">Laptop</h2>
      <p className="mb-4 mt-1 text-sm text-ink-muted">
        After you save, Kaizen sends a copy to your laptop over your private network. Background photos and unfinished
        drafts aren’t sent.
      </p>
      {sync.status !== 'off' && (
        <>
          <SyncStatus details />
          <button className={`${primary} mb-6 mt-3`} disabled={sync.status === 'sending'} onClick={() => void syncNow(true)}>
            Sync now
          </button>
        </>
      )}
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
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className={sync.status === 'off' ? primary : quiet} disabled={busy}>
            {busy ? 'Checking…' : 'Check connection'}
          </button>
          {sync.status !== 'off' && (
            <button type="button" className={quiet} onClick={turnOff}>Turn off</button>
          )}
        </div>
      </form>
      {result && <p role="status" className="mt-3 text-sm">{result.ok ? '✓ ' : ''}{result.message}</p>}
    </Card>
  )
}

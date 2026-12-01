/** `https://<laptop>.<tailnet>.ts.net`, or null. Only Tailscale addresses are accepted, so data can't be sent elsewhere by a typo. */
export function laptopAddress(input: string): string | null {
  const text = input.trim()
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`)
    const ok = url.protocol === 'https:' && url.hostname.endsWith('.ts.net') && !url.username && !url.port
    return ok ? url.origin : null
  } catch {
    return null
  }
}

const KEY = 'kaizen.laptopAddress'

/** Kept in localStorage, not settings: it belongs to this device, so restoring a backup elsewhere can't start sending from there. */
export const savedAddress = (): string => {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}
export const saveAddress = (address: string) => {
  try {
    if (address) localStorage.setItem(KEY, address)
    else localStorage.removeItem(KEY)
  } catch {
    // Storage blocked: sending stays off.
  }
}

export interface LaptopCheck {
  ok: boolean
  message: string
}

/** Asks the laptop receiver (receiver/app.py) to say hello. Sends no data. */
export async function checkLaptop(input: string): Promise<LaptopCheck> {
  const address = laptopAddress(input)
  if (!address) return { ok: false, message: 'Enter the laptop address. It ends in .ts.net.' }
  try {
    const res = await fetch(`${address}/hello`, { cache: 'no-store', signal: AbortSignal.timeout(10_000) })
    if (res.ok && (await res.json()).app === 'kaizen-receiver') return { ok: true, message: 'Connected to your laptop.' }
    return { ok: false, message: `Something answered, but not as expected (${res.status}).` }
  } catch {
    // Also what a stopped receiver looks like: Serve's own error page has no CORS header, so the browser hides it.
    return { ok: false, message: 'Can’t reach your laptop. Check that it’s awake, Tailscale is on for both, and the receiver is running.' }
  }
}

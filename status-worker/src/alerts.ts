/**
 * Alerts on Rob's phone and computer when someone is waiting on video. Standard web push: the Worker hands an encrypted
 * message to the browser maker's push service, which wakes the device. No account, no cost.
 */
export type Device = { endpoint: string; p256dh: string; auth: string }
export type Alert = { title: string; body: string; url: string; tag: string }
/** This Worker's own identity to the push services. Made once and kept in storage. */
export type PushKeys = { publicKey: string; privateKey: JsonWebKey }

/** Nobody waits longer than this, so a phone that was off doesn't buzz about someone long gone. */
const KEEP_TRYING_SECONDS = 10 * 60

const utf8 = new TextEncoder()
const b64 = (b: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const join = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) out.set(p, at), (at += p.length)
  return out
}

/** Checks what Rob's own page sent. */
export function readDevice(raw: unknown): Device | null {
  const d = raw as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null
  const endpoint = String(d?.endpoint ?? '')
  const p256dh = String(d?.keys?.p256dh ?? '')
  const auth = String(d?.keys?.auth ?? '')
  return endpoint.startsWith('https://') && endpoint.length < 1500 && p256dh.length < 200 && p256dh && auth.length < 100 && auth
    ? { endpoint, p256dh, auth }
    : null
}

export async function makeKeys(): Promise<PushKeys> {
  const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair
  return {
    publicKey: b64((await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer),
    privateKey: (await crypto.subtle.exportKey('jwk', pair.privateKey)) as JsonWebKey,
  }
}

async function hkdf(salt: Uint8Array, secret: Uint8Array, info: Uint8Array, bytes: number) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, bytes * 8))
}

/** RFC 8291: only the device that signed up can read the message. */
async function encrypt(text: string, device: Device) {
  const theirs = unb64(device.p256dh)
  const pair = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])) as CryptoKeyPair
  const ours = new Uint8Array((await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer)
  const theirKey = await crypto.subtle.importKey('raw', theirs, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  // The types call this field $public, but the runtime uses the standard name.
  const ecdh = { name: 'ECDH', public: theirKey } as unknown as SubtleCryptoDeriveKeyAlgorithm
  const shared = new Uint8Array(await crypto.subtle.deriveBits(ecdh, pair.privateKey, 256))
  const secret = await hkdf(unb64(device.auth), shared, join(utf8.encode('WebPush: info\0'), theirs, ours), 32)
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, secret, utf8.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt'])
  const iv = await hkdf(salt, secret, utf8.encode('Content-Encoding: nonce\0'), 12)
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(utf8.encode(text), new Uint8Array([2]))))
  return join(salt, new Uint8Array([0, 0, 16, 0, ours.length]), ours, sealed)
}

/** RFC 8292: proves to the push service that the message comes from the Worker the device signed up with. */
async function passport(endpoint: string, keys: PushKeys) {
  const part = (o: object) => b64(utf8.encode(JSON.stringify(o)))
  const claims = { aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://robanrud.com' }
  const text = `${part({ typ: 'JWT', alg: 'ES256' })}.${part(claims)}`
  const key = await crypto.subtle.importKey('jwk', keys.privateKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, utf8.encode(text))
  return `vapid t=${text}.${b64(sig)}, k=${keys.publicKey}`
}

/** 'gone' = the device turned alerts off or removed the app, so it can be forgotten. */
export async function push(device: Device, alert: Alert, keys: PushKeys): Promise<'sent' | 'gone' | 'failed'> {
  try {
    const res = await fetch(device.endpoint, {
      method: 'POST',
      headers: {
        Authorization: await passport(device.endpoint, keys),
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: String(KEEP_TRYING_SECONDS),
        Urgency: 'high',
      },
      body: await encrypt(JSON.stringify(alert), device),
      signal: AbortSignal.timeout(8000),
    })
    if (res.ok) return 'sent'
    console.error('Alert refused:', new URL(device.endpoint).host, res.status, (await res.text()).slice(0, 200))
    return res.status === 404 || res.status === 410 ? 'gone' : 'failed'
  } catch (e) {
    console.error('Alert not sent:', e instanceof Error ? e.message : e)
    return 'failed'
  }
}

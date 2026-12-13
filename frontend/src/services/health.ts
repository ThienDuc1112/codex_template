export async function checkBackend(signal: AbortSignal): Promise<void> {
  const response = await fetch('/api/v1/system/health', {
    signal,
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })
  if (!response.ok) throw new Error('Backend is unavailable')
  const body: unknown = await response.json()
  if (typeof body !== 'object' || body === null || !('status' in body) || body.status !== 'UP') {
    throw new Error('Backend is not healthy')
  }
}

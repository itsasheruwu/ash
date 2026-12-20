const site = 'https://itsasheruwu.github.io'
const key = 'ash:pageviews'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', site)
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).end()
  }
  if (req.method === 'POST' && req.headers.origin !== site) {
    return res.status(403).end()
  }

  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  if (!url || !token) return res.status(503).end()

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([req.method === 'POST' ? 'INCR' : 'GET', key]),
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return res.status(502).end()
    const { result } = await response.json()
    const views = Number(result)
    if (!Number.isSafeInteger(views) || views < 0) return res.status(502).end()
    return res.status(200).json({ views })
  } catch {
    return res.status(502).end()
  }
}

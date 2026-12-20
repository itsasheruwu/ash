import { BlobPreconditionFailedError, get, put } from '@vercel/blob'

const site = 'https://itsasheruwu.github.io'
const path = 'ash/pageviews.txt'

async function countViews(increment) {
  // Read directly from storage so even back-to-back visits see the latest write.
  for (let attempt = 0; attempt < 8; attempt++) {
    const current = await get(path, { access: 'private', useCache: false })
    const raw = current ? await new Response(current.stream).text() : '0'
    const views = Number(raw)
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(views + 1)) throw new Error('Invalid count')
    if (!increment) return views

    try {
      await put(path, String(views + 1), {
        access: 'private',
        addRandomSuffix: false,
        ...(current ? { ifMatch: current.blob.etag } : { allowOverwrite: false }),
      })
      return views + 1
    } catch (error) {
      // If another visit won the race, retry against its updated total.
      if (current && !(error instanceof BlobPreconditionFailedError)) throw error
      if (!current && !(await get(path, { access: 'private', useCache: false }))) throw error
      await new Promise(resolve => setTimeout(resolve, 25 + Math.random() * 75))
    }
  }
  throw new Error('Concurrent update limit reached')
}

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
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) return res.status(503).end()
  try {
    const views = await countViews(req.method === 'POST')
    return res.status(200).json({ views })
  } catch (error) {
    console.error('View counter unavailable', error.name)
    return res.status(502).end()
  }
}

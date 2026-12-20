// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { BlobPreconditionFailedError, get, put } from '@vercel/blob'
import handler from '../api/views.js'

vi.mock('@vercel/blob', async importOriginal => ({
  ...await importOriginal(),
  get: vi.fn(),
  put: vi.fn(),
}))

const site = 'https://itsasheruwu.github.io'
function stored(value) {
  return { stream: new Response(value).body, blob: { etag: 'version-' + value } }
}

async function request(method, origin = site) {
  const res = {
    setHeader: vi.fn(),
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
    end: vi.fn(),
  }
  await handler({ method, headers: { origin } }, res)
  return res
}

beforeEach(() => vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'test'))
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.resetAllMocks()
})

it('counts each visit from the same origin and keeps polling read-only', async () => {
  get.mockResolvedValueOnce(null).mockResolvedValueOnce(null)
    .mockResolvedValueOnce(stored('1')).mockResolvedValueOnce(stored('2'))
  expect((await request('GET')).json).toHaveBeenCalledWith({ views: 0 })
  expect((await request('POST')).json).toHaveBeenCalledWith({ views: 1 })
  expect(put).toHaveBeenCalledWith('ash/pageviews.txt', '1', expect.objectContaining({ allowOverwrite: false }))
  expect((await request('POST')).json).toHaveBeenCalledWith({ views: 2 })
  const poll = await request('GET')
  expect(poll.json).toHaveBeenCalledWith({ views: 2 })
  expect(poll.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Origin', site)
  expect(put).toHaveBeenCalledTimes(2)
})

it('retries concurrent writes against the latest version', async () => {
  get.mockResolvedValueOnce(stored('4')).mockResolvedValueOnce(stored('5'))
  put.mockRejectedValueOnce(new BlobPreconditionFailedError())
  expect((await request('POST')).json).toHaveBeenCalledWith({ views: 6 })
  expect(put).toHaveBeenLastCalledWith('ash/pageviews.txt', '6', expect.objectContaining({ ifMatch: 'version-5' }))
})

it('rejects writes from other origins before accessing storage', async () => {
  expect((await request('POST', 'https://example.org')).status).toHaveBeenCalledWith(403)
  expect(get).not.toHaveBeenCalled()
})

it('never resets an unreadable total', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  get.mockResolvedValueOnce(stored('invalid'))
  expect((await request('POST')).status).toHaveBeenCalledWith(502)
  expect(put).not.toHaveBeenCalled()
})

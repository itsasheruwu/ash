const handle = 'itsash583'

async function loadPhoto(embed) {
  const signal = AbortSignal.timeout(6500)
  const profile = await fetch('https://www.tiktok.com/' + (embed ? 'embed/' : '') + '@' + handle, {signal,headers:{Accept:'text/html'}})
  if (!profile.ok) throw new Error('Profile unavailable')
  const html = await profile.text()
  let sources
  if (embed) {
    const match = html.match(/<script[^>]+id="__FRONTITY_CONNECT_STATE__"[^>]*>(.*?)<\/script>/s)
    if (!match) throw new Error('Embed unavailable')
    const state = JSON.parse(match[1])
    sources = []
    JSON.stringify(state, (key,value) => {
      if (key === 'avatarThumbUrl' && typeof value === 'string') sources.push(value)
      return value
    })
  } else {
    const data = html.match(/<script[^>]+id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>(.*?)<\/script>/s)
    const user = data && JSON.parse(data[1]).__DEFAULT_SCOPE__?.['webapp.user-detail']?.userInfo?.user
    if (user?.uniqueId !== handle) throw new Error('Unexpected profile')
    sources = [user.avatarLarger, user.avatarMedium, user.avatarThumb]
  }
  for (const src of sources.slice(0,3)) {
    if (!src) continue
    const url = new URL(src)
    if (url.protocol !== 'https:' || !/\.(tiktokcdn(-us|-eu)?|tiktokv)\.com$/.test(url.hostname)) continue
    const image = await fetch(url, {signal, redirect:'manual'})
    const type = image.headers.get('Content-Type')?.split(';')[0]
    if (!image.ok || !['image/jpeg','image/png','image/webp'].includes(type)) continue
    const bytes = await image.arrayBuffer()
    if (bytes.byteLength > 0 && bytes.byteLength < 1500000) return {bytes, type}
  }
  throw new Error('No matching avatar')
}

function report(error) {
  const reason = error.message.replace(/https?:\/\/\S+/g, '[url]').slice(0,125)
  console.error('TikTok avatar refresh failed',error.name,reason)
}

export async function fetchPhoto() {
  try {
    return await loadPhoto(false)
  } catch (error) {
    report(error)
    return loadPhoto(true)
  }
}

export default async function avatar(db, request) {
  const now = Date.now()
  let row = await db.prepare("SELECT * FROM social_cache WHERE name='avatar'").first()
  if (Array.isArray(row?.photo)) row.photo = Uint8Array.from(row.photo).buffer
  if (!row || row.expires <= now) {
    try {
      const {bytes,type} = await fetchPhoto()
      await db.prepare('INSERT OR REPLACE INTO social_cache VALUES (?, ?, ?, ?)').bind('avatar',type,bytes,now+900000).run()
      row = {value:type, photo:bytes}
    } catch (err) {
      report(err)
      await db.prepare('INSERT OR REPLACE INTO social_cache VALUES (?, ?, ?, ?)')
        .bind('avatar',row?.value ?? null,row?.photo ?? null,now+60000).run()
    }
  }
  if (!row?.photo) return Response.redirect(new URL('/tiktok-avatar.jpg',request.url).href,302)
  return new Response(row.photo, {headers:{'Content-Type':row.value,'Cache-Control':'public, max-age=300'}})
}

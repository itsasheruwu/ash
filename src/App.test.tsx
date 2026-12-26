import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { profile } from './data/profile'
import { codingLanguages } from './data/developer'

vi.mock('@/lib/extractVibrantColorsFromImageUrl', async (importOriginal) => {
  const m = await importOriginal<typeof import('./lib/extractVibrantColorsFromImageUrl')>()
  return {
    ...m,
    extractVibrantColorsFromImageUrl: () => Promise.resolve(null),
  }
})

/** Flushes SpotifyStatusPill / fetch microtasks so async state updates stay inside `act`. */
function flushAsyncUi() {
  return act(async () => {
    await new Promise<void>((r) => {
      setTimeout(r, 0)
    })
  })
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (url: string): Promise<Response> =>
        Promise.resolve({
          ok: true,
          headers: new Headers({ 'content-type': 'application/json' }),
          json: () => Promise.resolve(url === '/api/reflection-views' ? { predestination: 0 }
            : url === '/api/reflection-views?id=predestination' ? { predestination: 1 }
            : { ok: true, state: 'idle' as const, track: null }),
        } as Response),
    ) as unknown as typeof fetch,
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Ash social hub', () => {
  it('opens a reflection and expands a citation before offering an external link', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()
    const href = screen.getByRole('link', { name: 'Reflections' }).getAttribute('href')
    expect(href).toBe('?reflections')
    vi.stubGlobal('scrollTo', vi.fn())
    const pause = screen.getByRole('button', { name: 'Pause scenery' })
    const originalUrl = window.location.href
    try {
      await user.click(screen.getByRole('link', { name: 'Reflections' }))
      expect(window.location.search).toBe('?reflections')
      expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' })
      expect(screen.getByRole('button', { name: 'Pause scenery' })).toBe(pause)
      await flushAsyncUi()
      expect(screen.getByRole('heading', { name: 'Reflections' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Back to Ash' })).toHaveAttribute('href', './')
      const cards = screen.getAllByRole('button', { name: /^Read / })
      expect(cards.map(card => within(card).getByText(/, 2026$/).textContent)).toEqual([
        'Dec 10, 2026', 'Dec 3, 2026', 'Nov 26, 2026', 'Nov 13, 2026',
      ])
      expect(cards[3]).toHaveAccessibleDescription('0 views')
      expect(cards[2]).toHaveAccessibleName(/purgatory/)
      await user.click(screen.getByRole('button', { name: /Read Why I don’t buy/ }))
      const reader = screen.getByRole('dialog', { name: /Calvinist/ })
      expect(await within(reader).findByText(/1 view$/)).toBeVisible()
      expect(within(reader).getByText('Nov 13, 2026')).toBeVisible()
      expect(screen.queryByRole('link', { name: /open source/i })).toBeNull()
      const verse = within(reader).getByRole('button', { name: 'James 2:24 · NIV' })
      await user.click(verse)
      const source = await screen.findByRole('link', { name: /open source/i })
      expect(source).toHaveAttribute('href', 'https://www.biblegateway.com/passage/?search=James%202%3A24&version=NIV')
      expect(source).toHaveAttribute('target', '_blank')
      await user.keyboard('{Escape}')
      expect(screen.queryByRole('link', { name: /open source/i })).toBeNull()
      expect(reader).toBeVisible()
      await user.click(within(reader).getByRole('button', { name: 'Westminster Confession 10.4' }))
      expect(await screen.findByRole('link', { name: /open source/i })).toHaveAttribute(
        'href', expect.stringContaining('opc.org/wcf.html#'),
      )
      await user.keyboard('{Escape}')
      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(cards[3]).toHaveAccessibleDescription('1 view')
      expect(vi.mocked(fetch).mock.calls.filter(([url, options]) =>
        String(url).startsWith('/api/reflection-views') && options?.method === 'POST')).toHaveLength(1)
      await user.click(screen.getByRole('link', { name: 'Back to Ash' }))
      await screen.findByRole('heading', { name: 'Ash' })
      expect(window.location.href).toBe(originalUrl)
      const visits = vi.mocked(fetch).mock.calls.filter(([url, options]) =>
        url === '/api/views' && options?.method === 'POST')
      expect(visits).toHaveLength(1)
    } finally {
      window.history.replaceState(null, '', originalUrl)
    }
  })

  it('renders the display name', async () => {
    render(<App />)
    await flushAsyncUi()
    expect(screen.getByRole('heading', { level: 1, name: 'Ash' })).toBeInTheDocument()
  })

  it('lets visitors pause the scenery and navigate between links and projects', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()

    await user.click(screen.getByRole('button', { name: 'Pause scenery' }))
    await user.click(screen.getByRole('button', { name: 'Resume scenery' }))
    expect(screen.getByRole('button', { name: 'Pause scenery' })).toBeInTheDocument()
    for (const name of ['Projects', 'Back to top']) {
      const href = screen.getByRole('link', { name }).getAttribute('href')
      expect(document.querySelector(href!)).toBeInTheDocument()
    }
  })

  it('shows hero aliases when the trigger is focused and hides on Escape', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()
    const trigger = screen.getByRole('button', { name: /other names and aliases/i })
    fireEvent.focus(trigger)
    expect(screen.getByText('Aliases')).toBeInTheDocument()
    expect(screen.getByText('cal')).toBeInTheDocument()
    expect(screen.getByText('Calico')).toBeInTheDocument()
    expect(screen.getByText('Sol')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByText('Aliases')).not.toBeInTheDocument()
  })

  it('renders active Instagram, Spotify, Apple Music, and YouTube destinations', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()

    const instagram = screen.getByRole('button', { name: /open instagram/i })
    expect(within(instagram).getByText('@itsdavidig + 2 more')).toBeInTheDocument()
    await user.click(instagram)

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '@riletto.app' })).toHaveAttribute(
      'href', 'https://www.instagram.com/riletto.app/',
    )
    const mainIg = screen.getByRole('link', { name: /^@itsdavidig$/i })
    const chooser = screen.getByRole('dialog')
    await user.click(screen.getByRole('button', { name: '@calissick' }))
    expect(screen.getByRole('dialog')).toBe(chooser)
    expect(screen.getByText(/it’s nothing personal/i)).toHaveFocus()
    const altIg = screen.getByRole('link', { name: 'Proceed' })
    expect(mainIg).toHaveAttribute('href', 'https://www.instagram.com/itsdavidig/')
    expect(altIg).toHaveAttribute('href', 'https://www.instagram.com/calissick/')
    expect(mainIg).toHaveAttribute('target', '_blank')
    expect(altIg).toHaveAttribute('target', '_blank')
    expect(mainIg).toHaveAttribute('rel', 'noopener noreferrer')
    expect(altIg).toHaveAttribute('rel', 'noopener noreferrer')

    const closeInstagramDialog = screen.getByRole('button', { name: /close/i })
    await user.click(closeInstagramDialog)

    const discord = screen.getByRole('link', { name: /open discord/i })
    expect(discord).toHaveAttribute('href', 'https://discord.com/users/1438433855445930059')
    expect(discord).toHaveAttribute('target', '_blank')
    expect(discord).toHaveAttribute('rel', 'noopener noreferrer')

    const spotify = screen.getByRole('link', { name: /open spotify/i })
    expect(spotify).toHaveAttribute(
      'href',
      'https://open.spotify.com/user/316plljirvcpala37jqitv2fhese?si=512c3823d07749a2'
    )
    expect(spotify).toHaveAttribute('target', '_blank')
    expect(spotify).toHaveAttribute('rel', 'noopener noreferrer')

    const appleMusic = screen.getByRole('link', { name: /open apple music/i })
    expect(appleMusic).toHaveAttribute('href', 'https://music.apple.com/profile/itsasheruwu')
    expect(appleMusic).toHaveAttribute('target', '_blank')
    expect(appleMusic).toHaveAttribute('rel', 'noopener noreferrer')

    expect(screen.getByRole('link', { name: 'Open ChatGPT' })).toHaveAttribute(
      'href', 'https://chatgpt.com/u/itsasheruwu',
    )
    expect(screen.getByRole('link', { name: 'Open Claude' })).toHaveAttribute(
      'href', 'https://claude.ai/u/itsasher',
    )
    expect(screen.getByRole('link', { name: 'Open GitHub' })).toHaveAttribute(
      'href', 'https://github.com/itsasheruwu',
    )
  })

  it.each([
    ['YouTube', '@itsasheruwu', '@rilettodotapp', 'https://www.youtube.com/'],
    ['Threads', '@itsdavidig', '@riletto.app', 'https://www.threads.com/'],
  ])('offers both %s profiles', async (platform, personal, riletto, base) => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()
    await user.click(screen.getByRole('button', { name: `Open ${platform}` }))
    for (const name of [personal, riletto]) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('href', base + name)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('has no coming-soon links in profile', async () => {
    expect(profile.links.filter((l) => l.status === 'coming_soon')).toHaveLength(0)
    render(<App />)
    await flushAsyncUi()
    expect(screen.getByRole('heading', { level: 2, name: 'Links' })).toBeInTheDocument()
    expect(screen.queryByText(/live link/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument()
  })

  it('renders TikTok in the main links grid with all three accounts', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()
    const tiktok = screen.getByRole('button', { name: /open tiktok/i })
    expect(screen.getByText('@itsash583 + 2 more')).toBeInTheDocument()
    await user.click(tiktok)

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '@soldoesthings' })).toHaveAttribute(
      'href', 'https://www.tiktok.com/@soldoesthings',
    )
    const ashTiktok = screen.getByRole('link', { name: /^@itsash583$/i })
    const chooser = screen.getByRole('dialog')
    await user.click(screen.getByRole('button', { name: '@calissick' }))
    expect(screen.getByRole('dialog')).toBe(chooser)
    expect(screen.getByText(/it’s nothing personal/i)).toHaveFocus()
    const calTiktok = screen.getByRole('link', { name: 'Proceed' })
    expect(ashTiktok).toHaveAttribute('href', 'https://www.tiktok.com/@itsash583')
    expect(calTiktok).toHaveAttribute('href', 'https://www.tiktok.com/@calissick')
    expect(ashTiktok).toHaveAttribute('target', '_blank')
    expect(calTiktok).toHaveAttribute('target', '_blank')
    expect(ashTiktok).toHaveAttribute('rel', 'noopener noreferrer')
    expect(calTiktok).toHaveAttribute('rel', 'noopener noreferrer')
    await user.click(screen.getByRole('button', { name: 'Go back' }))
    expect(screen.getByRole('dialog')).toBe(chooser)
    expect(screen.getByRole('button', { name: '@calissick' })).toHaveFocus()
    expect(screen.queryByRole('link', { name: 'Proceed' })).toBeNull()
  })

  it('renders the Cursor referral in the More section when expanded', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()
    expect(screen.getByRole('heading', { level: 2, name: 'More' })).toBeInTheDocument()
    const trigger = screen.getByRole('button', { name: 'More' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: /open cursor/i })).not.toBeInTheDocument()

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const cursor = screen.getByRole('link', { name: /open cursor/i })
    expect(cursor).toHaveAttribute('href', 'https://cursor.com/referral?code=HFH1ZWWFBDIC')
    expect(cursor).toHaveAttribute('target', '_blank')
    expect(cursor).toHaveAttribute('rel', 'noopener noreferrer')

    const opencode = screen.getByRole('link', { name: /open opencode go/i })
    expect(opencode).toHaveAttribute('href', 'https://opencode.ai/go?ref=1268ZV3QHE')
    expect(opencode).toHaveAttribute('target', '_blank')
    expect(opencode).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('does not render an X card', async () => {
    render(<App />)
    await flushAsyncUi()
    expect(screen.queryByText(/^x$/i)).not.toBeInTheDocument()
  })

  it('offers copy and mail app actions only after opening Email me', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()
    const trigger = screen.getByRole('button', { name: 'Email me' })
    expect(screen.queryByRole('link', { name: 'Open in mail app' })).toBeNull()
    await user.click(trigger)
    const email = 'david_priority_mail@icloud.com'
    const popup = await screen.findByRole('dialog', { name: email })
    expect(within(popup).getByRole('link', { name: 'Open in mail app' })).toHaveAttribute('href', `mailto:${email}`)
    await user.click(within(popup).getByRole('button', { name: 'Copy email' }))
    expect(await navigator.clipboard.readText()).toBe(email)
    expect(within(popup).getByText('Copied!')).toBeVisible()
    await user.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    const retry = await screen.findByRole('button', { name: 'Copy email' })
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('Denied'))
    try {
      await user.click(retry)
      expect(await screen.findByText(/Couldn’t copy/)).toBeVisible()
      expect(screen.getByText(email)).toBeVisible()
    } finally {
      write.mockRestore()
    }
    await user.click(document.body)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('renders the developer projects section', async () => {
    render(<App />)
    await flushAsyncUi()
    expect(screen.getByRole('heading', { level: 2, name: 'Development Projects' })).toBeInTheDocument()
    expect(screen.getByText("Projects I've shipped and maintain.")).toBeInTheDocument()
    const languages = screen.getByRole('list', { name: 'Programming languages' })
    expect(within(languages).getAllByRole('listitem').map(item => item.textContent))
      .toEqual([...new Set(codingLanguages)])
    expect(screen.getByRole('button', { name: /view details for veo/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /view details for crop photos/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /view details for graft/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /view details for ash links/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /view details for auto trade mod/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /view details for video frame post picker/i })
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('button', { name: /view details for/i })
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual([
      'View details for Ash Links',
      'View details for Auto Trade Mod',
      'View details for Crop Photos',
      'View details for Graft',
      'View details for Riletto',
      'View details for Veo',
      'View details for Vey Link',
      'View details for Video Frame Post Picker',
    ])
  })

  it('expands the tools list in the developer section', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()

    const trigger = screen.getByRole('button', { name: 'Tools' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('ChatGPT Pro 20x')).not.toBeInTheDocument()

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const projectsSection = screen.getByRole('heading', { level: 2, name: 'Development Projects' }).closest('section')!
    const tools = within(projectsSection)
    const list = tools.getByRole('list', { name: 'Development tools' })
    expect(within(list).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Claude Max 5x$100/mo',
      'ChatGPT Pro 20x$200/mo',
    ])
  })

  it('shows Graft’s tagline, landing page and GitHub repository', async () => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()

    await user.click(screen.getByRole('button', { name: /view details for graft/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Graft' })).toBeInTheDocument()
    expect(screen.getByText('Small fixes for Mac, Windows, and the web.')).toBeInTheDocument()
    const site = screen.getByRole('link', { name: /visit site/i })
    expect(site).toHaveAttribute('href', 'https://itsasheruwu.github.io/graft/')
    expect(site).toHaveAttribute('target', '_blank')
    expect(site).toHaveAttribute('rel', 'noopener noreferrer')

    const github = screen.getByRole('link', { name: /view on github/i })
    expect(github).toHaveAttribute('href', 'https://github.com/itsasheruwu/graft')
    expect(github).toHaveAttribute('target', '_blank')
    expect(github).toHaveAttribute('rel', 'noopener noreferrer')

    await user.click(screen.getByRole('button', { name: /^close$/i }))
    await act(async () => {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 200)
      })
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it.each([
    ['Vey Link', 'https://getveylink.app/'],
    ['Riletto', 'https://riletto.app'],
  ])('links to %s and restores focus after Escape', async (project, url) => {
    const user = userEvent.setup()
    render(<App />)
    await flushAsyncUi()

    const trigger = screen.getByRole('button', { name: `View details for ${project}` })
    await user.click(trigger)
    expect(screen.getByRole('dialog', { name: project })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Visit site/ })).toHaveAttribute('href', url)
    await user.keyboard('{Escape}')
    await vi.waitFor(() => expect(trigger).toHaveFocus())
  })
})

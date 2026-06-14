export interface OgData {
  title?: string
  description?: string
  image?: string
  siteName?: string
}

export async function fetchOgMetadata(url: string): Promise<OgData> {
  const parsed = new URL(url)
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`Unsupported protocol: ${parsed.protocol}`)
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 5000)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Feedwatcher/1.0 LinkPreview (+https://github.com/dyngnosis/feedwatcher)',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    })

    if (!response.ok) return {}

    const html = await response.text()
    return parseOgTags(html)
  } finally {
    clearTimeout(timeoutId)
  }
}

function parseOgTags(html: string): OgData {
  const result: OgData = {}
  const metaRe = /<meta\s+[^>]*>/gi
  const propRe = /property=["']og:(\w+)["']/i
  const contentRe = /content=["']([^"']*)["']/i

  let match: RegExpExecArray | null
  while ((match = metaRe.exec(html)) !== null) {
    const tag = match[0]
    const propMatch = propRe.exec(tag)
    const contentMatch = contentRe.exec(tag)
    if (propMatch && contentMatch) {
      const prop = propMatch[1].toLowerCase()
      if (prop === 'title') result.title = contentMatch[1]
      else if (prop === 'description') result.description = contentMatch[1]
      else if (prop === 'image') result.image = contentMatch[1]
      else if (prop === 'site_name') result.siteName = contentMatch[1]
    }
  }

  if (!result.title) {
    const titleMatch = /<title[^>]*>([^<]*)<\/title>/i.exec(html)
    if (titleMatch) result.title = titleMatch[1].trim()
  }

  return result
}

import Parser from 'rss-parser'

export interface ParsedArticle {
  guid: string
  title: string
  url: string
  author?: string
  content?: string
  summary?: string
  publishedAt?: Date
}

export interface ParsedFeed {
  title?: string
  description?: string
  siteUrl?: string
  items: ParsedArticle[]
}

export async function fetchAndParseFeed(url: string): Promise<ParsedFeed> {
  const parser = new Parser()
  const feed = await parser.parseURL(url)
  return {
    title: feed.title,
    description: feed.description,
    siteUrl: feed.link,
    items: (feed.items || []).map(item => ({
      guid: item.guid || item.link || String(Date.now() + Math.random()),
      title: item.title || 'Untitled',
      url: item.link || '',
      author: item.creator,
      content: item.content,
      summary: item.contentSnippet,
      publishedAt: item.pubDate ? new Date(item.pubDate) : undefined,
    })),
  }
}

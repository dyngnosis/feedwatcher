import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { fetchAndParseFeed } from '@/lib/feedParser'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  const feeds = await prisma.feed.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { articles: true } } },
  })

  return NextResponse.json(feeds)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  let url: string | undefined

  const contentType = req.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    const body = await req.json()
    url = body.url
  } else {
    const formData = await req.formData()
    url = formData.get('url') as string | undefined
  }

  if (!url) {
    return NextResponse.json({ error: 'URL is required.' }, { status: 400 })
  }

  try {
    new URL(url)
  } catch {
    return NextResponse.json({ error: 'Invalid URL.' }, { status: 400 })
  }

  let parsedFeed
  let fetchError: string | null = null

  try {
    parsedFeed = await fetchAndParseFeed(url)
  } catch (err) {
    fetchError = err instanceof Error ? err.message : 'Unknown fetch error'
    parsedFeed = { title: undefined, description: undefined, siteUrl: undefined, items: [] }
  }

  const feed = await prisma.feed.upsert({
    where: { url_userId: { url, userId } },
    update: {
      title: parsedFeed.title,
      description: parsedFeed.description,
      siteUrl: parsedFeed.siteUrl,
      lastFetched: fetchError ? undefined : new Date(),
      fetchError,
    },
    create: {
      url,
      title: parsedFeed.title,
      description: parsedFeed.description,
      siteUrl: parsedFeed.siteUrl,
      lastFetched: fetchError ? undefined : new Date(),
      fetchError,
      userId,
    },
  })

  if (parsedFeed.items.length > 0) {
    await Promise.all(
      parsedFeed.items.map(item =>
        prisma.article.upsert({
          where: { feedId_guid: { feedId: feed.id, guid: item.guid } },
          update: {
            title: item.title,
            url: item.url,
            author: item.author,
            content: item.content,
            summary: item.summary,
            publishedAt: item.publishedAt,
          },
          create: {
            feedId: feed.id,
            guid: item.guid,
            title: item.title,
            url: item.url,
            author: item.author,
            content: item.content,
            summary: item.summary,
            publishedAt: item.publishedAt,
          },
        })
      )
    )
  }

  const referer = req.headers.get('referer')
  if (referer && referer.includes('/feeds')) {
    return NextResponse.redirect(new URL('/feeds', req.url), 303)
  }

  return NextResponse.json({ feed, articlesAdded: parsedFeed.items.length }, { status: 201 })
}

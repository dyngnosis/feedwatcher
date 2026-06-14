import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  const feed = await prisma.feed.findFirst({
    where: { id: params.id, userId },
    include: {
      articles: {
        orderBy: { publishedAt: 'desc' },
        include: {
          userArticles: {
            where: { userId },
          },
        },
      },
    },
  })

  if (!feed) {
    return NextResponse.json({ error: 'Feed not found.' }, { status: 404 })
  }

  return NextResponse.json(feed)
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  const feed = await prisma.feed.findFirst({
    where: { id: params.id, userId },
  })

  if (!feed) {
    return NextResponse.json({ error: 'Feed not found.' }, { status: 404 })
  }

  await prisma.feed.delete({ where: { id: feed.id } })

  return NextResponse.json({ message: 'Feed deleted.' })
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const formData = await req.formData().catch(() => null)
  const method = formData?.get('_method')

  if (method === 'DELETE') {
    return DELETE(req, { params })
  }

  return NextResponse.json({ error: 'Method not allowed.' }, { status: 405 })
}

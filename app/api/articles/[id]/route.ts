import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  const body = await req.json() as {
    isRead?: boolean
    isFavorited?: boolean
  }

  const article = await prisma.article.findFirst({
    where: {
      id: params.id,
      feed: { userId },
    },
  })

  if (!article) {
    return NextResponse.json({ error: 'Article not found.' }, { status: 404 })
  }

  const updateData: {
    isRead?: boolean
    isFavorited?: boolean
    readAt?: Date | null
  } = {}

  if (typeof body.isRead === 'boolean') {
    updateData.isRead = body.isRead
    updateData.readAt = body.isRead ? new Date() : null
  }

  if (typeof body.isFavorited === 'boolean') {
    updateData.isFavorited = body.isFavorited
  }

  const userArticle = await prisma.userArticle.upsert({
    where: { userId_articleId: { userId, articleId: params.id } },
    update: updateData,
    create: {
      userId,
      articleId: params.id,
      isRead: body.isRead ?? false,
      isFavorited: body.isFavorited ?? false,
      readAt: body.isRead ? new Date() : null,
    },
  })

  return NextResponse.json(userArticle)
}

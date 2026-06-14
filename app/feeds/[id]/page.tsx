import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { formatDistanceToNow, format } from 'date-fns'

export default async function FeedPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/login')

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

  if (!feed) notFound()

  const unreadCount = feed.articles.filter(
    a => !a.userArticles[0]?.isRead
  ).length

  return (
    <div>
      <div className="mb-4">
        <Link href="/feeds" className="text-muted text-decoration-none small">
          &larr; Back to Feeds
        </Link>
        <div className="d-flex justify-content-between align-items-start mt-2">
          <div>
            <h1 className="h3 mb-1">{feed.title || 'Untitled Feed'}</h1>
            {feed.description && <p className="text-muted mb-1">{feed.description}</p>}
            <a href={feed.url} target="_blank" rel="noopener noreferrer" className="text-muted small">
              {feed.url}
            </a>
          </div>
          <div className="text-end">
            {unreadCount > 0 && (
              <span className="badge bg-primary fs-6 mb-1">{unreadCount} unread</span>
            )}
          </div>
        </div>
      </div>

      {feed.articles.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <p>No articles yet. Feed may still be fetching.</p>
        </div>
      ) : (
        <div className="list-group">
          {feed.articles.map(article => {
            const userArticle = article.userArticles[0]
            const isRead = userArticle?.isRead ?? false
            const isFavorited = userArticle?.isFavorited ?? false

            return (
              <div
                key={article.id}
                className={`list-group-item list-group-item-action ${isRead ? 'text-muted' : ''}`}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      {!isRead && <span className="badge bg-primary rounded-pill">New</span>}
                      {isFavorited && <span className="badge bg-warning text-dark">&#9733; Saved</span>}
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`fw-semibold text-decoration-none ${isRead ? 'text-muted' : 'text-dark'}`}
                      >
                        {article.title}
                      </a>
                    </div>
                    {article.summary && (
                      <p className="mb-1 small text-muted" style={{ maxWidth: '72ch' }}>
                        {article.summary.slice(0, 200)}{article.summary.length > 200 ? '…' : ''}
                      </p>
                    )}
                    <div className="small text-muted">
                      {article.author && <span className="me-2">By {article.author}</span>}
                      {article.publishedAt && (
                        <span title={format(new Date(article.publishedAt), 'PPPp')}>
                          {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="d-flex gap-2 ms-3 flex-shrink-0">
                    <button
                      className={`btn btn-sm ${isRead ? 'btn-outline-secondary' : 'btn-outline-primary'}`}
                      onClick={async () => {
                        await fetch(`/api/articles/${article.id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ isRead: !isRead }),
                        })
                      }}
                    >
                      {isRead ? 'Unread' : 'Mark read'}
                    </button>
                    <button
                      className={`btn btn-sm ${isFavorited ? 'btn-warning' : 'btn-outline-warning'}`}
                      onClick={async () => {
                        await fetch(`/api/articles/${article.id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ isFavorited: !isFavorited }),
                        })
                      }}
                    >
                      {isFavorited ? '★' : '☆'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

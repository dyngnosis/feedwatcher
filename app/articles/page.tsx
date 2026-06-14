import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDistanceToNow, format } from 'date-fns'

export default async function ArticlesPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/login')

  const userId = (session.user as { id: string }).id

  const feeds = await prisma.feed.findMany({
    where: { userId },
    select: { id: true },
  })

  const feedIds = feeds.map(f => f.id)

  const articles = await prisma.article.findMany({
    where: { feedId: { in: feedIds } },
    orderBy: { publishedAt: 'desc' },
    include: {
      feed: { select: { title: true, id: true } },
      userArticles: { where: { userId } },
    },
    take: 200,
  })

  const unreadCount = articles.filter(a => !a.userArticles[0]?.isRead).length

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">
          All Articles
          {unreadCount > 0 && (
            <span className="badge bg-primary ms-2 fs-6">{unreadCount} unread</span>
          )}
        </h1>
        <span className="text-muted small">Showing up to 200 newest articles</span>
      </div>

      {articles.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <p className="fs-5">No articles yet.</p>
          <p>
            <Link href="/feeds">Add some feeds</Link> to start seeing articles here.
          </p>
        </div>
      ) : (
        <div className="list-group">
          {articles.map(article => {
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
                    <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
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
                    <div className="small text-muted">
                      <Link href={`/feeds/${article.feed.id}`} className="me-2 text-decoration-none">
                        {article.feed.title || 'Feed'}
                      </Link>
                      {article.author && <span className="me-2">· {article.author}</span>}
                      {article.publishedAt && (
                        <span title={format(new Date(article.publishedAt), 'PPPp')}>
                          · {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="d-flex gap-2 ms-3 flex-shrink-0">
                    <button
                      className={`btn btn-sm ${isRead ? 'btn-outline-secondary' : 'btn-outline-primary'}`}
                      data-article-id={article.id}
                      data-action="toggle-read"
                      data-current={isRead ? '1' : '0'}
                    >
                      {isRead ? 'Unread' : 'Mark read'}
                    </button>
                    <button
                      className={`btn btn-sm ${isFavorited ? 'btn-warning' : 'btn-outline-warning'}`}
                      data-article-id={article.id}
                      data-action="toggle-favorite"
                      data-current={isFavorited ? '1' : '0'}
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

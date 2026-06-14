import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDistanceToNow, format } from 'date-fns'

export default async function FavoritesPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/login')

  const userId = (session.user as { id: string }).id

  const favorites = await prisma.userArticle.findMany({
    where: { userId, isFavorited: true },
    orderBy: { article: { publishedAt: 'desc' } },
    include: {
      article: {
        include: {
          feed: { select: { title: true, id: true } },
        },
      },
    },
  })

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">
          Favorites
          <span className="badge bg-warning text-dark ms-2 fs-6">{favorites.length}</span>
        </h1>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <p className="fs-5">No favorites yet.</p>
          <p>
            Star articles on the <Link href="/articles">Articles</Link> page or from any feed to save them here.
          </p>
        </div>
      ) : (
        <div className="list-group">
          {favorites.map(({ article, isRead }) => (
            <div
              key={article.id}
              className={`list-group-item list-group-item-action ${isRead ? 'text-muted' : ''}`}
            >
              <div className="d-flex justify-content-between align-items-start">
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="badge bg-warning text-dark">&#9733; Saved</span>
                    {!isRead && <span className="badge bg-primary rounded-pill">New</span>}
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
                <div className="ms-3 flex-shrink-0">
                  <button
                    className="btn btn-sm btn-warning"
                    data-article-id={article.id}
                    data-action="toggle-favorite"
                    data-current="1"
                  >
                    ★ Unsave
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

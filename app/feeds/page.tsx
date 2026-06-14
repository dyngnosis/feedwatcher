import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'

export default async function FeedsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/login')

  const userId = (session.user as { id: string }).id

  const feeds = await prisma.feed.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { articles: true } },
    },
  })

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">My Feeds</h1>
        <span className="text-muted">{feeds.length} feed{feeds.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card mb-4">
        <div className="card-header">Subscribe to a feed</div>
        <div className="card-body">
          <form action="/api/feeds" method="POST" className="d-flex gap-2">
            <input
              type="url"
              name="url"
              className="form-control"
              placeholder="https://example.com/feed.xml"
              required
            />
            <button type="submit" className="btn btn-primary text-nowrap">
              Add Feed
            </button>
          </form>
          <small className="text-muted mt-1 d-block">
            Paste an RSS or Atom feed URL above.
          </small>
        </div>
      </div>

      {feeds.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <p className="fs-5">No feeds yet.</p>
          <p>Add your first RSS or Atom feed URL above to get started.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Feed</th>
                <th>URL</th>
                <th className="text-center">Articles</th>
                <th>Last fetched</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {feeds.map(feed => (
                <tr key={feed.id}>
                  <td>
                    <Link href={`/feeds/${feed.id}`} className="fw-semibold text-decoration-none">
                      {feed.title || 'Untitled Feed'}
                    </Link>
                    {feed.fetchError && (
                      <div>
                        <span className="badge bg-danger ms-1" title={feed.fetchError}>Error</span>
                      </div>
                    )}
                  </td>
                  <td>
                    <a
                      href={feed.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted small text-truncate d-block"
                      style={{ maxWidth: 240 }}
                    >
                      {feed.url}
                    </a>
                  </td>
                  <td className="text-center">
                    <span className="badge bg-secondary">{feed._count.articles}</span>
                  </td>
                  <td className="text-muted small">
                    {feed.lastFetched
                      ? formatDistanceToNow(new Date(feed.lastFetched), { addSuffix: true })
                      : 'Never'}
                  </td>
                  <td>
                    <form action={`/api/feeds/${feed.id}`} method="POST">
                      <input type="hidden" name="_method" value="DELETE" />
                      <button
                        type="submit"
                        className="btn btn-outline-danger btn-sm"
                        onClick={e => {
                          if (!confirm('Remove this feed and all its articles?')) e.preventDefault()
                        }}
                      >
                        Remove
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

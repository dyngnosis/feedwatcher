'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatDistanceToNow, format } from 'date-fns'

interface OgData {
  title?: string
  description?: string
  image?: string
  siteName?: string
}

interface UserArticle {
  isRead: boolean
  isFavorited: boolean
}

interface Article {
  id: string
  title: string
  url: string
  author?: string
  summary?: string
  publishedAt?: string
  userArticles: UserArticle[]
}

interface Feed {
  id: string
  title?: string
  description?: string
  url: string
  articles: Article[]
}

function ArticleCard({ article }: { article: Article }) {
  const [og, setOg] = useState<OgData | null>(null)
  const userArticle = article.userArticles[0]
  const isRead = userArticle?.isRead ?? false
  const isFavorited = userArticle?.isFavorited ?? false

  useEffect(() => {
    fetch(`/api/og-preview?url=${encodeURIComponent(article.url)}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setOg(data) })
      .catch(() => {})
  }, [article.url])

  const handleReadToggle = async () => {
    await fetch(`/api/articles/${article.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isRead: !isRead }),
    })
    window.location.reload()
  }

  const handleFavoriteToggle = async () => {
    await fetch(`/api/articles/${article.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isFavorited: !isFavorited }),
    })
    window.location.reload()
  }

  return (
    <div className={`list-group-item list-group-item-action ${isRead ? 'text-muted' : ''}`}>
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
              {og?.title || article.title}
            </a>
            {og?.siteName && (
              <span className="badge bg-secondary fw-normal">{og.siteName}</span>
            )}
          </div>

          {og?.image && (
            <div className="mb-2">
              <img
                src={og.image}
                alt=""
                className="rounded"
                style={{ maxHeight: '120px', maxWidth: '220px', objectFit: 'cover' }}
              />
            </div>
          )}

          {(og?.description || article.summary) && (
            <p className="mb-1 small text-muted" style={{ maxWidth: '72ch' }}>
              {(og?.description || article.summary || '').slice(0, 200)}
              {(og?.description || article.summary || '').length > 200 ? '…' : ''}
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
            onClick={handleReadToggle}
          >
            {isRead ? 'Unread' : 'Mark read'}
          </button>
          <button
            className={`btn btn-sm ${isFavorited ? 'btn-warning' : 'btn-outline-warning'}`}
            onClick={handleFavoriteToggle}
          >
            {isFavorited ? '★' : '☆'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function FeedPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [feed, setFeed] = useState<Feed | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    fetch(`/api/feeds/${params.id}`)
      .then(r => {
        if (r.status === 401) { router.push('/login'); return null }
        if (r.status === 404) { setNotFound(true); return null }
        return r.json()
      })
      .then(data => {
        if (data) setFeed(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id, router])

  if (loading) {
    return <div className="text-center py-5 text-muted">Loading…</div>
  }

  if (notFound || !feed) {
    return <div className="text-center py-5 text-muted">Feed not found.</div>
  }

  const unreadCount = feed.articles.filter(a => !a.userArticles[0]?.isRead).length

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
          {feed.articles.map(article => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  )
}

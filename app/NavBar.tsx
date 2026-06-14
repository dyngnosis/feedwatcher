'use client'

import Link from 'next/link'
import { signOut } from 'next-auth/react'
import type { Session } from 'next-auth'

export default function NavBar({ session }: { session: Session | null }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand fw-bold" href="/">
          Feedwatcher
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
          aria-controls="navbarMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="navbarMain">
          {session ? (
            <>
              <ul className="navbar-nav me-auto">
                <li className="nav-item">
                  <Link className="nav-link" href="/feeds">Feeds</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" href="/articles">Articles</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" href="/favorites">Favorites</Link>
                </li>
              </ul>
              <ul className="navbar-nav ms-auto">
                <li className="nav-item">
                  <span className="nav-link text-light">{session.user?.email}</span>
                </li>
                <li className="nav-item">
                  <button
                    className="btn btn-outline-light btn-sm ms-2"
                    onClick={() => signOut({ callbackUrl: '/login' })}
                  >
                    Sign out
                  </button>
                </li>
              </ul>
            </>
          ) : (
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link className="nav-link" href="/login">Sign in</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/register">Register</Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  )
}

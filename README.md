# Feedwatcher

An RSS feed aggregator and reader built with Next.js 14, TypeScript, Prisma, and NextAuth.

## Features

- Subscribe to RSS and Atom feeds
- Browse articles across all feeds
- Mark articles as read/unread
- Favorite articles for later
- User authentication with credentials

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and set a secure random value for `NEXTAUTH_SECRET` (at least 32 characters).

### 3. Set up the database

```bash
npm run db:push
```

This creates the SQLite database and applies the schema.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech stack

- [Next.js 14](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Prisma](https://www.prisma.io/) with SQLite
- [NextAuth.js](https://next-auth.js.org/) for authentication
- [rss-parser](https://github.com/rbren/rss-parser) for feed parsing
- [Bootstrap 5](https://getbootstrap.com/) for styling

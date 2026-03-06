# 🎙 PostCast — Saved Posts Podcast Dashboard

A Next.js 14 application that aggregates saved/bookmarked posts from **X (Twitter)** and **LinkedIn**, analyzes them with Claude AI, and generates podcast episode scripts.

## Features

- **Unified dashboard** — view all your saved posts from X and LinkedIn in one place
- **Platform filter** — toggle between All / X / LinkedIn
- **Sync on demand** — fetch latest bookmarks from X API v2 + LinkedIn (via Playwright scraping)
- **AI analysis** — Claude `claude-sonnet-4-6` breaks down themes, insights, and audience
- **Podcast generation** — Claude writes a full 3–5 minute podcast script from any post
- **Episode page** — view, copy, or download the script; audio player ready for ElevenLabs TTS

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js v5 (Twitter OAuth) |
| AI | Anthropic Claude API (`claude-sonnet-4-6`) |
| LinkedIn scraping | Playwright (browser automation) |
| TTS (optional) | ElevenLabs API |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/postcast"
NEXTAUTH_SECRET="..."          # openssl rand -base64 32
NEXTAUTH_URL="http://localhost:3000"
TWITTER_CLIENT_ID="..."
TWITTER_CLIENT_SECRET="..."
ANTHROPIC_API_KEY="sk-ant-..."
```

### 3. Set up the database

```bash
npx prisma migrate dev --name init
```

### 4. Install Playwright browser

```bash
npx playwright install chromium
```

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage Flow

1. **Sign in** with X (Twitter) OAuth
2. **Add LinkedIn credentials** in the dashboard (used by Playwright to scrape your saved posts)
3. **Click "Sync Now"** — fetches bookmarks from X API and scrapes LinkedIn saved posts
4. **Browse posts** — filter by platform, scroll through your saved content
5. **Click "Analyze → 🎙"** on any post — Claude analyzes it
6. **Generate Podcast** — Claude writes a full podcast script
7. **View Episode** — read the script, copy it, or download as `.txt`

## LinkedIn Scraping Note

LinkedIn does not offer a public API for saved posts. This app uses **Playwright browser automation** to log into your account and scrape your own saved posts from `linkedin.com/my-items/saved-posts/`. This is intended for **personal use only**.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── sync/          # Fetch + store posts from X and LinkedIn
│   │   ├── analyze/       # Claude post analysis
│   │   ├── podcast/       # Claude podcast script generation
│   │   ├── posts/         # Paginated post listing
│   │   └── linkedin-credentials/  # Credential CRUD
│   ├── auth/signin/       # Sign-in page
│   ├── dashboard/         # Main dashboard
│   ├── posts/[id]/        # Post detail + analyze
│   └── podcast/[id]/      # Podcast episode view
├── components/
│   ├── PostCard.tsx
│   ├── PostFeed.tsx
│   └── LinkedInSetup.tsx
└── lib/
    ├── auth.ts            # NextAuth config
    ├── claude.ts          # Anthropic API calls
    ├── twitter.ts         # X API v2 bookmarks
    ├── linkedin-scraper.ts # Playwright scraper
    └── prisma.ts          # Prisma client
```

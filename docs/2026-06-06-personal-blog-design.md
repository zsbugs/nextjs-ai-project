<!--
 * @Descripttion: 
 * @version: 0.0.0
 * @Author: 福哥
 * @Date: 2026-06-06 14:54:04
 * @LastEditors: 福哥
 * @LastEditTime: 2026-06-06 14:54:09
 * @FilePath: \my-nextjs-ai-project\docs\2026-06-06-personal-blog-design.md
-->
# Personal Blog — Design Spec

## Overview

A minimal personal blog built with Next.js App Router. Content is authored in Markdown files stored in the repository. Two pages: homepage with article list, and article detail page. Self-hosted on a Node.js server.

## Tech Stack

| Concern | Choice |
|---------|--------|
| Framework | Next.js (App Router) |
| Content | Markdown files in `content/posts/` |
| Markdown parsing | `gray-matter` + `remark` / `remark-html` |
| Styling | Tailwind CSS + `@tailwindcss/typography` |
| Theme | Light mode only |
| Deployment | Self-hosted Node.js server |

## Directory Structure

```
my-blog/
├── content/posts/              # Markdown articles
│   ├── 2024-01-01-hello-world.md
│   └── 2024-01-02-second-post.md
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Homepage → article list
│   │   ├── not-found.tsx       # 404 page
│   │   └── posts/[slug]/
│   │       └── page.tsx        # Article detail page
│   └── lib/posts.ts            # Data layer: read and parse markdown
├── tailwind.config.ts
├── next.config.ts
└── package.json
```

## Data Flow

```
content/posts/*.md
       │
       ▼
  src/lib/posts.ts
  ├── fs.readdir → scan file list
  ├── gray-matter → parse frontmatter + body
  └── remark → body Markdown → HTML
       │
       ├── getAllPosts() → homepage: returns list (title, date, excerpt, slug)
       └── getPostBySlug() → detail: returns single post with full HTML
       │
       ▼
  Server Components render pages
```

- `src/lib/posts.ts` is the single data layer, encapsulating all filesystem and markdown logic.
- Both pages are Server Components — zero client-side JavaScript.
- Slug derivation: `hello-world.md` → `/posts/hello-world`.

## Markdown Article Format

```markdown
---
title: "Hello World"
date: "2024-01-01"
---

Content starts here. Standard Markdown syntax supported.
```

| Field | Required | Format |
|-------|----------|--------|
| `title` | Yes | String |
| `date` | Yes | `YYYY-MM-DD` |

- Slug = filename without `.md` suffix.
- Excerpt = first 200 plain-text characters of body (auto-generated, no manual field).

## Pages

### Homepage (`/`)

- Article list sorted by date descending.
- Each item: title (links to detail page), date, excerpt.
- Single-column layout, `max-w-2xl`, centered.

### Article Detail (`/posts/[slug]`)

- Title + date + rendered body.
- Single-column with `prose` styling via `@tailwindcss/typography`.

### 404

- Standard `not-found.tsx` for non-existent slugs.

## Dependencies

```json
{
  "dependencies": {
    "gray-matter": "^4.x",
    "remark": "^15.x",
    "remark-html": "^16.x"
  },
  "devDependencies": {
    "@tailwindcss/typography": "^0.5.x",
    "tailwindcss": "^3.x"
  }
}
```

## Deployment

- Build: `next build`
- Run: `next start` (Node.js server)
- No external database or CMS required.

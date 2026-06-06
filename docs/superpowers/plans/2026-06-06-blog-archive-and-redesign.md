# 博客归档功能与界面美化 — 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为基于 Markdown 文件的极简博客添加标签/分类/归档浏览功能，并将界面升级为现代卡片式设计。

**Architecture:** 纯 React Server Components，基于文件系统的 Markdown 内容，通过扩展 `src/lib/posts.ts` 数据层驱动所有页面。全局导航和可复用卡片组件置于 `src/components/`。零客户端 JS，不引入新依赖。

**Tech Stack:** Next.js 16.2.7, React 19, Tailwind CSS 3.4, TypeScript 5, gray-matter, remark

---

## 文件结构预览

```
src/
├── components/           # 新建
│   ├── NavBar.tsx        # 新建 — 全局导航栏
│   ├── Footer.tsx        # 新建 — 全局页脚
│   ├── PostCard.tsx      # 新建 — 文章卡片
│   └── TagBadge.tsx      # 新建 — 标签徽章
├── lib/
│   └── posts.ts          # 修改 — 扩展接口和查询函数
├── app/
│   ├── globals.css       # 修改 — 背景色
│   ├── layout.tsx        # 修改 — 添加 NavBar + Footer
│   ├── page.tsx          # 修改 — 重写为卡片网格
│   ├── not-found.tsx     # 保留
│   ├── posts/
│   │   └── [slug]/
│   │       └── page.tsx  # 修改 — 添加标签/分类展示
│   ├── tags/             # 新建
│   │   ├── page.tsx      # 新建 — 标签总览
│   │   └── [tag]/
│   │       └── page.tsx  # 新建 — 标签筛选
│   ├── categories/       # 新建
│   │   ├── page.tsx      # 新建 — 分类总览
│   │   └── [category]/
│   │       └── page.tsx  # 新建 — 分类筛选
│   └── archive/
│       └── page.tsx      # 新建 — 文章归档
```

---

### Task 1: 扩展数据层 `src/lib/posts.ts`

**Files:**
- Modify: `src/lib/posts.ts`

- [ ] **Step 1: 添加新接口和扩展 PostSummary**

在现有 `PostSummary` 接口之后、`Post` 接口之前，添加新类型定义，并扩展 `PostSummary`：

```typescript
export interface PostSummary {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  category?: string;
  tags?: string[];
}

export interface Post extends PostSummary {
  contentHtml: string;
}

export interface CategoryInfo {
  name: string;
  count: number;
  latestPost: PostSummary;
}

export interface TagInfo {
  name: string;
  count: number;
}

export interface ArchiveGroup {
  year: string;
  months: {
    month: string;
    posts: PostSummary[];
  }[];
}
```

- [ ] **Step 2: 更新 `getAllPosts` 中的 `tags` 处理**

在 `getAllPosts` 函数的 `return` 对象中，确保读取 `data.tags` 并做规范化处理（YAML 中单值会被解析为 string，多值为 array）：

```typescript
const rawTags = data.tags;
const tags: string[] | undefined = rawTags == null
  ? undefined
  : (Array.isArray(rawTags) ? rawTags : [rawTags]);
```

`PostSummary` 返回对象更新为：

```typescript
return {
  slug,
  title: data.title as string,
  date: data.date as string,
  excerpt: extractExcerpt(content),
  category: data.category as string | undefined,
  tags,
};
```

- [ ] **Step 3: 添加 `getAllCategories` 函数**

在 `getPostBySlug` 函数之后添加：

```typescript
export function getAllCategories(): CategoryInfo[] {
  const posts = getAllPosts();
  const categoryMap = new Map<string, PostSummary[]>();

  for (const post of posts) {
    const cat = post.category || "未分类";
    if (!categoryMap.has(cat)) categoryMap.set(cat, []);
    categoryMap.get(cat)!.push(post);
  }

  return Array.from(categoryMap.entries())
    .map(([name, catPosts]) => ({
      name,
      count: catPosts.length,
      latestPost: catPosts[0],
    }))
    .sort((a, b) => b.count - a.count);
}
```

- [ ] **Step 4: 添加 `getAllTags` 函数**

```typescript
export function getAllTags(): TagInfo[] {
  const posts = getAllPosts();
  const tagMap = new Map<string, number>();

  for (const post of posts) {
    for (const tag of post.tags || []) {
      tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
    }
  }

  return Array.from(tagMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}
```

- [ ] **Step 5: 添加 `getPostsByCategory` 函数**

```typescript
export function getPostsByCategory(category: string): PostSummary[] {
  const posts = getAllPosts();
  return posts.filter((post) => (post.category || "未分类") === category);
}
```

- [ ] **Step 6: 添加 `getPostsByTag` 函数**

```typescript
export function getPostsByTag(tag: string): PostSummary[] {
  const posts = getAllPosts();
  return posts.filter((post) => (post.tags || []).includes(tag));
}
```

- [ ] **Step 7: 添加 `getPostsByYear` 函数**

```typescript
export function getPostsByYear(): ArchiveGroup[] {
  const posts = getAllPosts();
  const yearMap = new Map<string, Map<string, PostSummary[]>>();

  for (const post of posts) {
    const parts = post.date.split("-");
    const year = parts[0];
    const month = parts[1];

    if (!yearMap.has(year)) yearMap.set(year, new Map());
    const monthMap = yearMap.get(year)!;
    if (!monthMap.has(month)) monthMap.set(month, []);
    monthMap.get(month)!.push(post);
  }

  return Array.from(yearMap.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, monthMap]) => ({
      year,
      months: Array.from(monthMap.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([month, monthPosts]) => ({
          month,
          posts: monthPosts,
        })),
    }));
}
```

- [ ] **Step 8: 构建验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 9: 提交**

```bash
git add src/lib/posts.ts
git commit -m "feat: extend posts lib with category/tag/archive queries"
```

---

### Task 2: 创建可复用组件

**Files:**
- Create: `src/components/TagBadge.tsx`
- Create: `src/components/PostCard.tsx`
- Create: `src/components/NavBar.tsx`
- Create: `src/components/Footer.tsx`

- [ ] **Step 1: 创建 `src/components/TagBadge.tsx`**

```typescript
import Link from "next/link";

export default function TagBadge({ tag }: { tag: string }) {
  return (
    <Link
      href={`/tags/${encodeURIComponent(tag)}`}
      className="inline-flex text-xs font-medium bg-blue-50 text-blue-500 rounded-full px-2.5 py-0.5 hover:bg-blue-100 transition-colors"
    >
      {tag}
    </Link>
  );
}
```

- [ ] **Step 2: 创建 `src/components/PostCard.tsx`**

```typescript
import Link from "next/link";
import { PostSummary } from "@/lib/posts";
import TagBadge from "./TagBadge";

export default function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
      {post.category && (
        <Link
          href={`/categories/${encodeURIComponent(post.category)}`}
          className="inline-block text-xs font-medium text-blue-500 bg-blue-50 rounded-full px-3 py-1 mb-3 hover:bg-blue-100 transition-colors"
        >
          {post.category}
        </Link>
      )}
      <h2 className="text-xl font-bold tracking-tight mb-2">
        <Link
          href={`/posts/${post.slug}`}
          className="hover:text-blue-500 transition-colors"
        >
          {post.title}
        </Link>
      </h2>
      <time className="text-sm text-gray-400">{post.date}</time>
      <p className="mt-3 text-gray-600 line-clamp-2">{post.excerpt}</p>
      {post.tags && post.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <TagBadge key={tag} tag={tag} />
          ))}
        </div>
      )}
    </article>
  );
}
```

- [ ] **Step 3: 创建 `src/components/NavBar.tsx`**

```typescript
import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/categories", label: "分类" },
  { href: "/tags", label: "标签" },
  { href: "/archive", label: "归档" },
];

export default function NavBar() {
  return (
    <nav className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-100">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link
          href="/"
          className="text-lg font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent"
        >
          我的博客
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-gray-600 hover:text-blue-500 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Mobile hamburger (CSS-only) */}
        <input type="checkbox" id="menu-toggle" className="hidden peer" />
        <label
          htmlFor="menu-toggle"
          className="md:hidden cursor-pointer flex flex-col gap-1.5 p-2"
        >
          <span className="block w-5 h-0.5 bg-gray-600 rounded transition-transform peer-checked:rotate-45 peer-checked:translate-y-1" />
          <span className="block w-5 h-0.5 bg-gray-600 rounded transition-opacity peer-checked:opacity-0" />
          <span className="block w-5 h-0.5 bg-gray-600 rounded transition-transform peer-checked:-rotate-45 peer-checked:-translate-y-1" />
        </label>

        {/* Mobile menu dropdown */}
        <div className="hidden peer-checked:block absolute top-14 left-0 right-0 bg-white border-b border-gray-100 md:hidden">
          <div className="max-w-4xl mx-auto px-4 py-3 flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-gray-600 hover:text-blue-500 transition-colors py-2"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
```

- [ ] **Step 4: 创建 `src/components/Footer.tsx`**

```typescript
export default function Footer() {
  return (
    <footer className="border-t border-gray-100 mt-16 py-8">
      <p className="text-center text-sm text-gray-400">
        &copy; 2026 我的博客 &middot; 基于 Next.js 构建
      </p>
    </footer>
  );
}
```

- [ ] **Step 5: 构建验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 6: 提交**

```bash
git add src/components/
git commit -m "feat: add NavBar, Footer, PostCard, TagBadge components"
```

---

### Task 3: 更新全局布局和样式

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/not-found.tsx`

- [ ] **Step 1: 更新全局背景色**

编辑 `src/app/globals.css`，将 `background: #ffffff` 改为 `#FAFAFA`：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background: #FAFAFA;
  color: #171717;
  font-family: Arial, Helvetica, sans-serif;
}
```

- [ ] **Step 2: 修复 `not-found.tsx` 避免嵌套 `<main>`**

将 `<main>` 改为 `<div>`（layout 已包裹 `<main>`）：

```typescript
// src/app/not-found.tsx — 将 <main> 改为 <div>
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-center">
      <h1 className="text-4xl font-bold mb-4">404</h1>
      <p className="text-gray-600 mb-8">页面未找到。</p>
      <Link href="/" className="text-blue-600 hover:underline">
        &larr; 返回首页
      </Link>
    </div>
  );
}
```

- [ ] **Step 3: 更新根布局**

编辑 `src/app/layout.tsx`，引入 NavBar 和 Footer，并添加 `antialiased` 和新的背景文字色：

```typescript
import type { Metadata } from "next";
import "./globals.css";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "个人博客",
  description: "一个极简的个人博客",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="bg-[#FAFAFA] text-[#171717] antialiased min-h-screen flex flex-col">
        <NavBar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 3: 构建验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 5: 提交**

```bash
git add src/app/globals.css src/app/layout.tsx src/app/not-found.tsx
git commit -m "feat: update global layout with NavBar, Footer, and new color scheme"
```

---

### Task 4: 重写首页

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: 重写 `src/app/page.tsx`**

将现有内容替换为卡片网格布局：

```typescript
import { getAllPosts } from "@/lib/posts";
import PostCard from "@/components/PostCard";

export default function HomePage() {
  const posts = getAllPosts();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-3">
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            欢迎来到我的博客
          </span>
        </h1>
        <p className="text-gray-500">分享技术与生活，记录成长点滴</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
```

注意：layout.tsx 已包含 `<main>` 包裹，首页外层改用 `<div>` 避免嵌套 `<main>`。

- [ ] **Step 2: 构建验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 3: 提交**

```bash
git add src/app/page.tsx
git commit -m "feat: redesign homepage with card grid layout"
```

---

### Task 5: 更新文章详情页

**Files:**
- Modify: `src/app/posts/[slug]/page.tsx`

- [ ] **Step 1: 添加标签和分类展示**

编辑 `src/app/posts/[slug]/page.tsx`，引入 `TagBadge` 并在标题下方增加分类和标签区域：

```typescript
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/posts";
import TagBadge from "@/components/TagBadge";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link
        href="/"
        className="text-sm text-gray-500 hover:underline mb-6 inline-block"
      >
        &larr; 返回
      </Link>

      <article>
        <h1 className="text-3xl font-bold tracking-tight mb-3">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <time className="text-sm text-gray-400">{post.date}</time>
          {post.category && (
            <Link
              href={`/categories/${encodeURIComponent(post.category)}`}
              className="text-xs font-medium text-blue-500 bg-blue-50 rounded-full px-3 py-1 hover:bg-blue-100 transition-colors"
            >
              {post.category}
            </Link>
          )}
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} />
            ))}
          </div>
        )}

        <div
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </article>
    </div>
  );
}
```

- [ ] **Step 2: 构建验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 3: 提交**

```bash
git add src/app/posts/[slug]/page.tsx
git commit -m "feat: add category and tags display to post detail page"
```

---

### Task 6: 创建标签页面

**Files:**
- Create: `src/app/tags/page.tsx`
- Create: `src/app/tags/[tag]/page.tsx`

- [ ] **Step 1: 创建标签总览页 `src/app/tags/page.tsx`**

```typescript
import Link from "next/link";
import { getAllTags } from "@/lib/posts";

export default function TagsPage() {
  const tags = getAllTags();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">标签</h1>

      {tags.length === 0 ? (
        <p className="text-gray-500">暂无标签。</p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {tags.map((tag) => (
            <Link
              key={tag.name}
              href={`/tags/${encodeURIComponent(tag.name)}`}
              className="inline-flex items-center gap-2 bg-white rounded-xl shadow-sm px-5 py-3 hover:shadow-md hover:-translate-y-0.5 transition-all"
            >
              <span className="font-medium text-gray-800">{tag.name}</span>
              <span className="text-sm text-gray-400">({tag.count})</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 创建标签筛选页 `src/app/tags/[tag]/page.tsx`**

```typescript
import Link from "next/link";
import { getPostsByTag } from "@/lib/posts";
import PostCard from "@/components/PostCard";

interface Props {
  params: Promise<{ tag: string }>;
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag);
  const posts = getPostsByTag(decodedTag);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link
        href="/tags"
        className="text-sm text-gray-500 hover:underline mb-4 inline-block"
      >
        &larr; 返回标签
      </Link>

      <h1 className="text-3xl font-bold mb-2">标签: {decodedTag}</h1>
      <p className="text-gray-500 mb-8">{posts.length} 篇文章</p>

      {posts.length === 0 ? (
        <p className="text-gray-500">暂无文章。</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: 构建验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 4: 提交**

```bash
git add src/app/tags/
git commit -m "feat: add tags overview and tag filter pages"
```

---

### Task 7: 创建分类页面

**Files:**
- Create: `src/app/categories/page.tsx`
- Create: `src/app/categories/[category]/page.tsx`

- [ ] **Step 1: 创建分类总览页 `src/app/categories/page.tsx`**

```typescript
import Link from "next/link";
import { getAllCategories } from "@/lib/posts";

export default function CategoriesPage() {
  const categories = getAllCategories();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">分类</h1>

      {categories.length === 0 ? (
        <p className="text-gray-500">暂无分类。</p>
      ) : (
        <div className="space-y-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${encodeURIComponent(cat.name)}`}
              className="flex items-center justify-between bg-white rounded-xl shadow-sm px-6 py-4 hover:shadow-md transition-shadow"
            >
              <div>
                <span className="font-medium text-gray-800">{cat.name}</span>
                <span className="ml-3 text-sm text-gray-400">
                  {cat.count} 篇
                </span>
              </div>
              <span className="text-sm text-gray-400 truncate ml-4 max-w-xs">
                {cat.latestPost.title}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 创建分类筛选页 `src/app/categories/[category]/page.tsx`**

```typescript
import Link from "next/link";
import { getPostsByCategory } from "@/lib/posts";
import PostCard from "@/components/PostCard";

interface Props {
  params: Promise<{ category: string }>;
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const posts = getPostsByCategory(decodedCategory);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link
        href="/categories"
        className="text-sm text-gray-500 hover:underline mb-4 inline-block"
      >
        &larr; 返回分类
      </Link>

      <h1 className="text-3xl font-bold mb-2">分类: {decodedCategory}</h1>
      <p className="text-gray-500 mb-8">{posts.length} 篇文章</p>

      {posts.length === 0 ? (
        <p className="text-gray-500">暂无文章。</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: 构建验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 4: 提交**

```bash
git add src/app/categories/
git commit -m "feat: add categories overview and category filter pages"
```

---

### Task 8: 创建归档页面

**Files:**
- Create: `src/app/archive/page.tsx`

- [ ] **Step 1: 创建 `src/app/archive/page.tsx`**

```typescript
import Link from "next/link";
import { getPostsByYear } from "@/lib/posts";

export default function ArchivePage() {
  const archive = getPostsByYear();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">文章归档</h1>

      {archive.length === 0 ? (
        <p className="text-gray-500">暂无文章。</p>
      ) : (
        <div className="space-y-10">
          {archive.map((group) => (
            <section key={group.year}>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {group.year}
              </h2>
              <div className="border-l-2 border-gray-200 ml-2 space-y-6">
                {group.months.map((m) => (
                  <div key={m.month} className="relative pl-8">
                    <div className="absolute left-0 top-1.5 -translate-x-1/2 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-[#FAFAFA]" />
                    <h3 className="text-sm font-medium text-gray-500 mb-3">
                      {parseInt(m.month)}月
                    </h3>
                    <div className="space-y-2">
                      {m.posts.map((post) => (
                        <div
                          key={post.slug}
                          className="flex items-baseline gap-3"
                        >
                          <span className="text-sm text-gray-400 shrink-0">
                            {post.date.slice(8)}
                          </span>
                          <Link
                            href={`/posts/${post.slug}`}
                            className="text-gray-700 hover:text-blue-500 transition-colors"
                          >
                            {post.title}
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 构建验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 3: 提交**

```bash
git add src/app/archive/
git commit -m "feat: add archive page with timeline layout"
```

---

### Task 9: 为示例文章添加分类/标签

**Files:**
- Modify: `content/posts/2024-01-01-hello-world.md`
- Modify: `content/posts/2024-01-02-second-post.md`
- Modify: `content/posts/demo.md`

- [ ] **Step 1: 更新 `content/posts/2024-01-01-hello-world.md`**

在 frontmatter 中增加 `category` 和 `tags`：

```markdown
---
title: "你好，世界"
date: "2024-01-01"
category: "生活"
tags: ["随笔"]
---

欢迎来到我的博客！这是第一篇文章。

## 关于我

我是一名开发者，热爱技术和写作。这里会记录我的学习心得和生活感悟。

## 这个博客会写什么

我会分享关于 Web 开发、编程技巧、开源项目等方面的内容。

敬请期待更多内容！
```

- [ ] **Step 2: 更新 `content/posts/2024-01-02-second-post.md`**

```markdown
---
title: "我的技术栈"
date: "2024-01-02"
category: "技术"
tags: ["React", "Next.js", "TypeScript"]
---

这是我的第二篇博客文章，想和大家分享一下我日常使用的技术栈。

## 前端

- **框架：** React 和 Next.js
- **样式：** Tailwind CSS
- **语言：** TypeScript

## 后端

- **运行时：** Node.js
- **数据库：** PostgreSQL

## 工具

- **编辑器：** VS Code
- **版本控制：** Git
- **部署：** 自托管服务器

感谢阅读！
```

- [ ] **Step 3: 更新 `content/posts/demo.md`**

```markdown
---
title: "我的个人next测试"
date: "2026-06-06"
category: "技术"
tags: ["Next.js"]
---

# 我的个人next测试
## 是不是有什么特殊功能
```

- [ ] **Step 4: 提交**

```bash
git add content/posts/
git commit -m "docs: add category and tags to sample posts"
```

---

### Task 10: 最终构建验证

**Files:** 无变更，仅验证

- [ ] **Step 1: 类型检查**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npx tsc --noEmit
```

Expected: 无类型错误。

- [ ] **Step 2: 生产构建**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npm run build
```

Expected: 构建成功，无错误。

- [ ] **Step 3: 启动开发服务器手动验证**

```bash
cd C:/Users/Administrator/Desktop/my-nextjs-ai-project && npm run dev
```

验证以下页面均可正常访问：
- http://localhost:3000/ — 首页卡片网格
- http://localhost:3000/tags — 标签总览
- http://localhost:3000/tags/React — 标签筛选
- http://localhost:3000/categories — 分类总览
- http://localhost:3000/categories/技术 — 分类筛选
- http://localhost:3000/archive — 归档时间轴
- http://localhost:3000/posts/2024-01-01-hello-world — 文章详情（含分类和标签）

确认后 `Ctrl+C` 停止服务器。

- [ ] **Step 4: 最终提交**

```bash
git status
```

如果干净，无需额外提交。

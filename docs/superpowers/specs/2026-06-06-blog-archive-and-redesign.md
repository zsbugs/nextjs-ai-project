# 博客归档功能与界面美化 — 设计规格

> 日期：2026-06-06 | 状态：已确认

## 1. 概述

在现有基于 Markdown 文件的极简博客基础上，增加标签、分类、归档等浏览功能，并对界面进行现代化卡片式美化。保持无数据库、轻量、零客户端 JS 的架构。

## 2. 目标与非目标

### 目标
- 新增标签（tags）和分类（category）系统，增强文章可发现性
- 新增 `/tags`、`/categories`、`/archive` 页面
- 首页改为现代卡片式布局
- 全局导航栏和页脚
- 不引入任何新的 NPM 依赖

### 非目标（YAGNI）
- 搜索、分页、RSS、暗色模式、评论
- 在线编辑器、管理后台
- 数据库迁移

## 3. 数据模型

### Frontmatter 扩展

在现有 `title`、`date` 基础上增加两个可选字段：

```yaml
---
title: "文章标题"
date: "2024-01-01"
category: "技术"           # 可选，单分类
tags: ["React", "Next.js"]  # 可选，多标签
---
```

- `category`——每篇文章一个分类，缺省显示"未分类"
- `tags`——每篇文章零到多个标签，缺省为空数组

### TypeScript 类型

```typescript
// src/lib/posts.ts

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

### 新增查询函数

| 函数 | 返回类型 | 说明 |
|------|----------|------|
| `getAllCategories()` | `CategoryInfo[]` | 所有分类及文章数 |
| `getAllTags()` | `TagInfo[]` | 所有标签及文章数 |
| `getPostsByCategory(c)` | `PostSummary[]` | 按分类筛选 |
| `getPostsByTag(t)` | `PostSummary[]` | 按标签筛选 |
| `getPostsByYear()` | `ArchiveGroup[]` | 按年-月归档 |

## 4. 路由设计

所有页面均为 React Server Components。

| 路由 | 页面 | 状态 |
|------|------|------|
| `/` | 首页（重写） | 修改 |
| `/posts/[slug]` | 文章详情（微调） | 修改 |
| `/tags` | 标签总览 | 新增 |
| `/tags/[tag]` | 标签筛选列表 | 新增 |
| `/categories` | 分类总览 | 新增 |
| `/categories/[category]` | 分类筛选列表 | 新增 |
| `/archive` | 文章归档 | 新增 |

文件结构：

```
src/app/
├── layout.tsx                     # 根布局（添加 NavBar + Footer）
├── page.tsx                       # 首页（重写）
├── globals.css                    # 全局样式（更新配色变量）
├── tags/
│   ├── page.tsx
│   └── [tag]/
│       └── page.tsx
├── categories/
│   ├── page.tsx
│   └── [category]/
│       └── page.tsx
├── archive/
│   └── page.tsx
├── posts/
│   └── [slug]/
│       └── page.tsx               # 微调：增加标签/分类展示
└── not-found.tsx                  # 保留不变
```

## 5. 组件树

### 全局组件（在 layout.tsx 中）

**NavBar**——顶部导航栏
- `sticky top-0`，`bg-white/80 backdrop-blur`
- 左侧：站点名（蓝色渐变文字，链接到 `/`）
- 右侧：首页 · 分类 · 标签 · 归档 四个链接
- 当前页高亮（下划线样式）
- 移动端：纯 CSS 汉堡菜单，无 JS

**Footer**——页脚
- 居中，`text-sm text-gray-400`
- `© 2026 我的博客 · 基于 Next.js 构建`

### 可复用组件

| 组件 | 用途 | 使用位置 |
|------|------|----------|
| `PostCard` | 文章卡片 | 首页、分类页、标签页 |
| `TagBadge` | 标签圆角徽章 | PostCard、文章详情 |
| `CategoryLink` | 分类链接 | PostCard、文章详情 |
| `TagCloud` | 标签云列表 | `/tags` |
| `CategoryList` | 分类列表 | `/categories` |
| `Timeline` | 归档时间轴 | `/archive` |

所有组件均为服务端组件，无 `"use client"`。

## 6. 视觉规范

### 配色

| 角色 | 值 |
|------|-----|
| 页面背景 | `#FAFAFA` |
| 卡片背景 | `#FFFFFF` |
| 主文字 | `#171717` |
| 辅助文字 | `#6B7280` (gray-500) |
| 主强调色 | `#3B82F6` (blue-500) |
| 渐变辅助 | `#8B5CF6` (purple-500) |
| 标签徽章背景 | `#EFF6FF` (blue-50) |
| 标签徽章文字 | `#3B82F6` (blue-500) |

### 排版

- 标题字体：系统无衬线栈，`font-bold` + `tracking-tight`
- 正文字体：系统无衬线栈，`text-gray-600`
- 文章正文：`prose`（@tailwindcss/typography）
- 卡片圆角：`rounded-xl`（12px）
- 标签徽章圆角：`rounded-full`

### 首页布局

- 顶部欢迎区：大标题 + 副标题，居中
- 卡片网格：`grid grid-cols-1 md:grid-cols-2 gap-6`
- 卡片内结构：分类标签 → 标题 → 日期 → 摘要 → 标签徽章
- hover 效果：`shadow-lg -translate-y-1` 微上浮

### 归档页

- 时间轴布局：左侧竖线（`border-l-2`）+ 圆点（`w-3 h-3 rounded-full bg-blue-500`）
- 按年份分组，年内按月排列
- 每项：月-日 + 文章标题链接

## 7. 边界处理

| 场景 | 处理方式 |
|------|----------|
| 文章无 category | 显示"未分类" |
| 文章无 tags | 不渲染标签区域 |
| 中文 tag/category 在 URL | `encodeURIComponent` / `decodeURIComponent` |
| 标签/分类下无文章 | 显示空状态提示 + 返回链接 |
| 归档为空 | 显示"暂无文章" |
| 文章 slug 不存在 | 触发 `notFound()`，已有处理 |
| 标签/分类为特殊字符 | 正常 encode/decode 即可覆盖 |

## 8. 实现顺序

1. **数据层** — 扩展 `src/lib/posts.ts` 的接口和查询函数
2. **全局布局** — 更新 `layout.tsx`，添加 NavBar + Footer
3. **全局样式** — 更新 `globals.css`，扩展 Tailwind 配置
4. **首页** — 重写 `page.tsx`，卡片网格布局
5. **文章详情** — 微调，增加标签/分类展示
6. **标签页** — 创建 `/tags` 和 `/tags/[tag]`
7. **分类页** — 创建 `/categories` 和 `/categories/[category]`
8. **归档页** — 创建 `/archive`

## 9. 不引入新依赖

所有功能基于现有依赖实现：
- `gray-matter`（frontmatter 解析）
- `remark` + `remark-html`（Markdown 渲染）
- `tailwindcss` + `@tailwindcss/typography`（样式）
- Next.js 内置的文件系统 API

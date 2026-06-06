import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const postsDirectory = path.join(process.cwd(), 'content/posts');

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

function extractExcerpt(content: string, maxLength: number = 200): string {
  const plainText = content
    .replace(/[#*`\[\]()>!\-|~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (plainText.length <= maxLength) {
    return plainText;
  }
  return plainText.slice(0, maxLength).replace(/\s+\S*$/, '') + '...';
}

export function getAllPosts(): PostSummary[] {
  const filenames = fs.readdirSync(postsDirectory);

  const posts = filenames
    .filter((filename) => filename.endsWith('.md'))
    .map((filename) => {
      const slug = filename.replace(/\.md$/, '');
      const fullPath = path.join(postsDirectory, filename);
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const { data, content } = matter(fileContents);

      const rawTags = data.tags;
      const tags: string[] | undefined = rawTags == null
        ? undefined
        : (Array.isArray(rawTags) ? rawTags : [rawTags]);

      return {
        slug,
        title: data.title as string,
        date: data.date as string,
        excerpt: extractExcerpt(content),
        category: data.category as string | undefined,
        tags,
      };
    });

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const fullPath = path.join(postsDirectory, `${slug}.md`);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  const rawTags = data.tags;
  const tags: string[] | undefined = rawTags == null
    ? undefined
    : (Array.isArray(rawTags) ? rawTags : [rawTags]);

  const processedContent = await remark().use(html).process(content);
  const contentHtml = processedContent.toString();

  return {
    slug,
    title: data.title as string,
    date: data.date as string,
    excerpt: extractExcerpt(content),
    category: data.category as string | undefined,
    tags,
    contentHtml,
  };
}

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

export function getPostsByCategory(category: string): PostSummary[] {
  const posts = getAllPosts();
  return posts.filter((post) => (post.category || "未分类") === category);
}

export function getPostsByTag(tag: string): PostSummary[] {
  const posts = getAllPosts();
  return posts.filter((post) => (post.tags || []).includes(tag));
}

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

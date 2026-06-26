import Link from "next/link";
import { PostSummary } from "@/lib/posts";
import TagBadge from "./TagBadge";

export default function PostCard({ post }: { post: PostSummary }) {
  const estimateReadingTime = (excerpt: string) => {
    const wordsPerMinute = 200;
    const wordCount = excerpt.split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
  };

  return (
    <article className="group bg-white rounded-xl shadow-card p-6 hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 cursor-pointer">
      <div className="flex items-center justify-between mb-3">
        {post.category && (
          <Link
            href={`/categories/${encodeURIComponent(post.category)}`}
            className="inline-flex items-center text-xs font-medium text-primary-600 bg-primary-50 rounded-full px-3 py-1 hover:bg-primary-100 transition-colors"
          >
            {post.category}
          </Link>
        )}
        <span className="text-xs text-surface-400 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-surface-300" />
          {estimateReadingTime(post.excerpt)} 分钟阅读
        </span>
      </div>
      <h2 className="text-xl font-bold text-surface-900 tracking-tight mb-2 leading-snug">
        <Link
          href={`/posts/${post.slug}`}
          className="group-hover:text-primary-600 transition-colors"
        >
          {post.title}
        </Link>
      </h2>
      <div className="flex items-center gap-2 mb-3">
        <time className="text-sm text-surface-400">{post.date}</time>
        <span className="w-1 h-1 rounded-full bg-surface-300" />
        <span className="text-sm text-surface-400">作者</span>
      </div>
      <p className="text-surface-600 line-clamp-2 leading-relaxed mb-4">
        {post.excerpt}
      </p>
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <TagBadge key={tag} tag={tag} />
          ))}
        </div>
      )}
      <div className="mt-4 pt-4 border-t border-surface-100 flex items-center justify-end">
        <Link
          href={`/posts/${post.slug}`}
          className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 group/link"
        >
          阅读更多
          <span className="w-2 h-2 border-r-2 border-b-2 border-primary-600 rotate-45 transition-transform group-hover/link:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}

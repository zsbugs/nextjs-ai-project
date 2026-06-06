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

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

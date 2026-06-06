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

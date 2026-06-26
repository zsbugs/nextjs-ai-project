import { getAllPosts } from "@/lib/posts";
import PostCard from "@/components/PostCard";

export default function HomePage() {
  const posts = getAllPosts();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 via-primary-400 to-blue-600 p-12 mb-12 shadow-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            欢迎来到我的博客
          </h1>
          <p className="text-lg md:text-xl text-white/90 font-light max-w-2xl mx-auto mb-6">
            分享技术与生活，记录成长点滴
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-white/80">
            <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
              技术分享
            </span>
            <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
              生活感悟
            </span>
            <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
              成长记录
            </span>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-surface-900">最新文章</h2>
        <span className="text-sm text-surface-500">共 {posts.length} 篇文章</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}

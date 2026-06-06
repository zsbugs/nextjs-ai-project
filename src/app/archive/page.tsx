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

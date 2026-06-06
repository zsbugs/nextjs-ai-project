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

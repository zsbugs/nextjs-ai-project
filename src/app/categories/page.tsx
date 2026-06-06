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

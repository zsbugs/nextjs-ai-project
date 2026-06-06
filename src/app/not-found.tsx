import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-center">
      <h1 className="text-4xl font-bold mb-4">404</h1>
      <p className="text-gray-600 mb-8">页面未找到。</p>
      <Link href="/" className="text-blue-600 hover:underline">
        &larr; 返回首页
      </Link>
    </div>
  );
}

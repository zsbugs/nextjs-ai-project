import Link from "next/link";

export default function TagBadge({ tag }: { tag: string }) {
  return (
    <Link
      href={`/tags/${encodeURIComponent(tag)}`}
      className="inline-flex text-xs font-medium bg-blue-50 text-blue-500 rounded-full px-2.5 py-0.5 hover:bg-blue-100 transition-colors"
    >
      {tag}
    </Link>
  );
}

import Link from "next/link";

export default function TagBadge({ tag }: { tag: string }) {
  return (
    <Link
      href={`/tags/${encodeURIComponent(tag)}`}
      className="inline-flex items-center text-xs font-medium bg-surface-100 text-surface-600 rounded-full px-3 py-1 hover:bg-primary-50 hover:text-primary-600 transition-all duration-200"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-surface-400 mr-1.5" />
      {tag}
    </Link>
  );
}

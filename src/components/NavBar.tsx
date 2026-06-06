import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/categories", label: "分类" },
  { href: "/tags", label: "标签" },
  { href: "/archive", label: "归档" },
];

export default function NavBar() {
  return (
    <nav className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-100">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link
          href="/"
          className="text-lg font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent"
        >
          我的博客
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-gray-600 hover:text-blue-500 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Mobile hamburger (CSS-only) */}
        <input type="checkbox" id="menu-toggle" className="hidden peer" />
        <label
          htmlFor="menu-toggle"
          className="md:hidden cursor-pointer flex flex-col gap-1.5 p-2"
        >
          <span className="block w-5 h-0.5 bg-gray-600 rounded transition-transform peer-checked:rotate-45 peer-checked:translate-y-1" />
          <span className="block w-5 h-0.5 bg-gray-600 rounded transition-opacity peer-checked:opacity-0" />
          <span className="block w-5 h-0.5 bg-gray-600 rounded transition-transform peer-checked:-rotate-45 peer-checked:-translate-y-1" />
        </label>

        {/* Mobile menu dropdown */}
        <div className="hidden peer-checked:block absolute top-14 left-0 right-0 bg-white border-b border-gray-100 md:hidden">
          <div className="max-w-4xl mx-auto px-4 py-3 flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-gray-600 hover:text-blue-500 transition-colors py-2"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

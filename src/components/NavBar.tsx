"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/categories", label: "分类" },
  { href: "/tags", label: "标签" },
  { href: "/archive", label: "归档" },
];

export default function NavBar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white shadow-md"
          : "bg-white/80 backdrop-blur-md"
      }`}
    >
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="text-xl font-bold text-primary-600 hover:text-primary-700 transition-colors"
        >
          我的博客
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative px-4 py-2 text-sm font-medium text-surface-600 hover:text-primary-600 transition-colors rounded-md hover:bg-primary-50"
            >
              {link.label}
              <span className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-primary-500 transition-all duration-200 -translate-x-1/2 hover:w-3/4" />
            </Link>
          ))}
        </div>

        <input type="checkbox" id="menu-toggle" className="hidden peer" />
        <label
          htmlFor="menu-toggle"
          className="md:hidden cursor-pointer flex flex-col gap-1.5 p-2 rounded-md hover:bg-surface-100 transition-colors"
        >
          <span className="block w-5 h-0.5 bg-surface-600 rounded transition-transform peer-checked:rotate-45 peer-checked:translate-y-1" />
          <span className="block w-5 h-0.5 bg-surface-600 rounded transition-opacity peer-checked:opacity-0" />
          <span className="block w-5 h-0.5 bg-surface-600 rounded transition-transform peer-checked:-rotate-45 peer-checked:-translate-y-1" />
        </label>

        <div className="hidden peer-checked:block absolute top-16 left-0 right-0 bg-white shadow-lg border-t border-surface-100 md:hidden">
          <div className="max-w-4xl mx-auto px-4 py-2 flex flex-col">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-3 text-sm font-medium text-surface-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-colors"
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

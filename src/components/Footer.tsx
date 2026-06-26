export default function Footer() {
  return (
    <footer className="bg-surface-50 border-t border-surface-200 mt-16 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-primary-600">我的博客</span>
            <span className="text-sm text-surface-400">分享技术与生活</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-surface-500">
            <span>&copy; 2026</span>
            <span className="hidden md:inline">|</span>
            <span>基于 Next.js AI 构建</span>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-surface-200 text-center">
          <p className="text-xs text-surface-400">
            保持热爱，奔赴山海
          </p>
        </div>
      </div>
    </footer>
  );
}

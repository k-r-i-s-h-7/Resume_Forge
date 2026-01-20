export const SkeletonLoader = () => (
  <div className="animate-pulse space-y-8 max-w-4xl mx-auto pt-8">
    {[1, 2, 3].map((i) => (
      <div key={i} className="flex gap-4">
        <div className="w-10 h-10 bg-slate-200 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-slate-200 rounded w-1/4" />
          <div className="h-4 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
        </div>
      </div>
    ))}
  </div>
);
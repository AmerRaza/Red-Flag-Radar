export function SkeletonLine({ className = '' }: { className?: string }) {
  return (
    <div
      className={`bg-[#E4DDCE]/60 rounded-md animate-pulse ${className}`}
    />
  );
}

export function SkeletonCircle({ className = '' }: { className?: string }) {
  return (
    <div
      className={`bg-[#E4DDCE]/60 rounded-full animate-pulse ${className}`}
    />
  );
}

export function PersonDetailSkeleton() {
  return (
    <div className="flex flex-col animate-[fadeIn_0.3s_ease-out]">
      {/* Header skeleton */}
      <div className="flex justify-between items-start mb-4">
        <div className="space-y-2">
          <SkeletonLine className="w-32 h-7" />
          <SkeletonLine className="w-24 h-3" />
        </div>
        <div className="flex gap-2">
          <SkeletonLine className="w-28 h-9 rounded-lg" />
          <SkeletonLine className="w-16 h-9 rounded-lg" />
        </div>
      </div>

      {/* Radar skeleton */}
      <div className="mt-5 bg-white border border-[#E4DDCE] rounded-xl p-4">
        <SkeletonLine className="w-24 h-3 mb-1" />
        <SkeletonLine className="w-48 h-2.5 mb-4" />
        <div className="h-[260px] flex items-center justify-center">
          <SkeletonCircle className="w-48 h-48" />
        </div>
      </div>

      {/* Collapsible sections skeleton */}
      {[1, 2].map((i) => (
        <div key={i} className="mt-4 bg-white border border-[#E4DDCE] rounded-xl p-4">
          <div className="flex justify-between items-center">
            <div className="space-y-1.5">
              <SkeletonLine className="w-28 h-3" />
              <SkeletonLine className="w-40 h-2.5" />
            </div>
            <SkeletonCircle className="w-5 h-5" />
          </div>
        </div>
      ))}

      {/* Timeline skeleton */}
      <div className="mt-6">
        <SkeletonLine className="w-16 h-3 mb-3" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white border border-[#E4DDCE] rounded-xl p-4 mb-2.5">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <SkeletonLine className="w-14 h-4 rounded-full" />
                <SkeletonLine className="w-20 h-2.5" />
              </div>
              <SkeletonLine className="w-10 h-2.5" />
            </div>
            <SkeletonLine className="w-full h-3 mb-1.5" />
            <SkeletonLine className="w-3/4 h-3 mb-3" />
            <div className="flex gap-1.5">
              <SkeletonLine className="w-16 h-5 rounded-full" />
              <SkeletonLine className="w-20 h-5 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EntryFormSkeleton() {
  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      <SkeletonLine className="w-16 h-4" />
      <SkeletonLine className="w-full h-12 rounded-lg" />
      <SkeletonLine className="w-full h-32 rounded-lg" />
      <div className="grid grid-cols-3 gap-2">
        <SkeletonLine className="h-12 rounded-lg" />
        <SkeletonLine className="h-12 rounded-lg" />
        <SkeletonLine className="h-12 rounded-lg" />
      </div>
      <SkeletonLine className="w-full h-12 rounded-lg" />
      <SkeletonLine className="w-full h-14 rounded-lg" />
    </div>
  );
}

export function PeopleListSkeleton() {
  return (
    <div className="space-y-2 animate-[fadeIn_0.3s_ease-out]">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-lg">
          <SkeletonCircle className="w-10 h-10" />
          <div className="space-y-1.5">
            <SkeletonLine className="w-24 h-3" />
            <SkeletonLine className="w-16 h-2.5" />
          </div>
        </div>
      ))}
    </div>
  );
}

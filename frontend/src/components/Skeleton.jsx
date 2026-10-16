// Shape-matching shimmer placeholder — pass width/height via className
// (e.g. "h-4 w-24"). Mirrors the management system's `.skeleton` block
// pattern: render N of these in the exact layout of the real content so
// there's no shift when data arrives, instead of a spinner.
export default function Skeleton({ className = "" }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function RecordCardSkeleton() {
  return (
    <div className="card flex items-start gap-4 p-5">
      <Skeleton className="h-10 w-10 flex-shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-24 rounded" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-2/3 rounded" />
        <Skeleton className="h-3 w-1/3 rounded" />
      </div>
      <Skeleton className="h-8 w-20 flex-shrink-0 rounded-xl" />
    </div>
  );
}

export function CouncilorCardSkeleton() {
  return (
    <div className="card flex flex-col items-center gap-3 p-5 text-center">
      <Skeleton className="h-20 w-20 rounded-full" />
      <Skeleton className="h-4 w-24 rounded" />
      <Skeleton className="h-3 w-16 rounded" />
      <Skeleton className="h-5 w-20 rounded-full" />
    </div>
  );
}

export function FeedPostSkeleton() {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 flex-shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-40 rounded" />
          <Skeleton className="h-3 w-24 rounded" />
        </div>
      </div>
      <div className="mt-3 space-y-2">
        <Skeleton className="h-3.5 w-full rounded" />
        <Skeleton className="h-3.5 w-5/6 rounded" />
      </div>
    </div>
  );
}

export function ContentPostSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="aspect-[16/9] w-full rounded-none" />
      <div className="space-y-2 p-5">
        <Skeleton className="h-4 w-1/2 rounded" />
        <Skeleton className="h-3 w-1/3 rounded" />
        <Skeleton className="h-3 w-full rounded" />
        <Skeleton className="h-3 w-5/6 rounded" />
      </div>
    </div>
  );
}

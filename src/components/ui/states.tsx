export function Spinner({ label = "Memuat" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-cocoa-500">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-mauve border-t-plum"
      />
      <span>{label}</span>
    </span>
  );
}

export function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[12px] bg-plum-100 ${className}`}
    />
  );
}

export function LoadingState({ label = "Memuat data" }: { label?: string }) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <SkeletonBox className="h-56 w-full" />
      <SkeletonBox className="h-6 w-2/3" />
      <SkeletonBox className="h-4 w-1/2" />
      <p className="text-sm text-cocoa-500">{label}...</p>
    </div>
  );
}

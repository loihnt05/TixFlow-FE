import { Skeleton } from "@/components/ui/skeleton";

export function Loading({
  label = "Loading…",
  children,
  className,
}: {
  label?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function SectionHeadingSkeleton() {
  return (
    <div className="mb-6 space-y-2.5">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="h-7 w-64 max-w-full" />
      <Skeleton className="h-3 w-80 max-w-full" />
    </div>
  );
}

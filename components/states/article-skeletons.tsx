import { Skeleton } from "@/components/ui/skeleton";
import { Loading } from "./skeleton-loading";

export function ArticleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-4 sm:p-5">
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <div className="flex items-center gap-2 border-t border-gray-100 pt-3">
          <Skeleton className="h-5 w-5 rounded-full" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    </div>
  );
}

export function ArticleGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <ArticleCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ArticlesListSkeleton() {
  return (
    <Loading label="Loading articles" className="min-h-screen overflow-x-clip bg-white pb-24">
      <Skeleton className="h-9 w-full rounded-none bg-gray-900" />
      <div className="container flex h-[74px] items-center justify-between">
        <Skeleton className="h-9 w-32 rounded-full" />
        <div className="hidden gap-5 md:flex">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-4 w-20" />
          ))}
        </div>
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
      <Skeleton className="h-[250px] sm:h-[340px] lg:h-[400px] w-full rounded-none" />
      <section className="container max-w-[1160px] mt-10">
        <Skeleton className="mb-6 h-5 w-36" />
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <Skeleton className="h-6 w-11/12" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-12 w-full" />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-[16/9] w-full rounded-none" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </Loading>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <Loading label="Loading article" className="container max-w-3xl py-8 sm:py-12">
      <Skeleton className="h-5 w-28 rounded-full" />
      <Skeleton className="mt-4 h-9 w-full" />
      <Skeleton className="mt-2 h-9 w-2/3" />
      <div className="mt-5 flex items-center gap-3">
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-3.5 w-40" />
      </div>
      <Skeleton className="mt-8 aspect-[16/9] w-full rounded-2xl" />
      <div className="mt-8 space-y-3">
        {[100, 96, 99, 92, 100, 84, 97, 60].map((width, index) => (
          <Skeleton key={index} className="h-3.5" style={{ width: `${width}%` }} />
        ))}
      </div>
    </Loading>
  );
}

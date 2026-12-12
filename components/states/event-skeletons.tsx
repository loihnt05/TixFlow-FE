import { Skeleton } from "@/components/ui/skeleton";
import { Loading, SectionHeadingSkeleton } from "./skeleton-loading";

export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200/80 bg-white shadow-sm">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="space-y-2.5 p-3">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="mt-2.5 h-[34px] w-full rounded-full" />
      </div>
    </div>
  );
}

export function EventGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }, (_, index) => (
        <EventCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <Loading
      label="Loading home page"
      className="min-h-screen overflow-x-clip bg-[#FDFCFD] pb-16"
    >
      <div className="container pt-6">
        <Skeleton className="mx-auto h-[50px] max-w-[680px] rounded-lg" />
      </div>
      <div className="container mt-6">
        <Skeleton className="aspect-[16/7] w-full rounded-2xl" />
      </div>
      <div className="bg-trending">
        <div className="container">
          <Skeleton className="mx-auto mb-6 h-7 w-48 bg-white/50" />
          <div className="grid grid-cols-5 justify-items-center gap-6 overflow-hidden">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton
                key={index}
                className="aspect-[4/5] w-full max-w-[236.4px] rounded-[4px] bg-white/50"
              />
            ))}
          </div>
        </div>
      </div>
      <section className="container py-8">
        <SectionHeadingSkeleton />
        <EventGridSkeleton count={10} />
      </section>
    </Loading>
  );
}

export function EventsListSkeleton() {
  return (
    <Loading label="Loading events" className="ambient-page min-h-screen py-6 sm:py-8">
      <div className="container grid items-start gap-6 lg:grid-cols-[276px_1fr] xl:gap-7">
        <aside className="hidden space-y-3.5 lg:block">
          <Skeleton className="h-24 w-full rounded-xl bg-white" />
          <Skeleton className="h-48 w-full rounded-xl bg-white" />
          <Skeleton className="h-28 w-full rounded-xl bg-white" />
          <Skeleton className="h-32 w-full rounded-xl bg-white" />
          <Skeleton className="h-72 w-full rounded-xl bg-white" />
        </aside>
        <div>
          <Skeleton className="mb-5 h-8 w-40" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4 sm:gap-5">
            {Array.from({ length: 12 }, (_, index) => (
              <EventCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    </Loading>
  );
}

export function EventDetailSkeleton() {
  return (
    <Loading label="Loading event" className="container py-6 sm:py-8">
      <Skeleton className="aspect-[16/7] w-full rounded-2xl" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4 max-w-full" />
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="space-y-2.5 pt-4">
            {[100, 95, 90, 98, 70].map((width, index) => (
              <Skeleton key={index} className="h-3.5" style={{ width: `${width}%` }} />
            ))}
          </div>
        </div>
        <div className="h-fit space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-full" />
        </div>
      </div>
    </Loading>
  );
}

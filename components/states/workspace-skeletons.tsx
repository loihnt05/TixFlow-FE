import { Skeleton } from "@/components/ui/skeleton";
import { Loading } from "./skeleton-loading";

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <Loading label="Loading data">
      <div className="space-y-3">
        <div className="flex gap-4">
          {Array.from({ length: columns }, (_, index) => (
            <Skeleton key={index} className="h-3 flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="flex gap-4 border-t border-slate-100 pt-3">
            {Array.from({ length: columns }, (_, column) => (
              <Skeleton key={column} className="h-5 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </Loading>
  );
}

export function DashboardSkeleton({ withSidebar = true }: { withSidebar?: boolean }) {
  return (
    <Loading label="Loading dashboard" className="bg-[#f8f9fb]">
      <div
        className={`container grid gap-6 py-6 lg:py-8 ${
          withSidebar ? "lg:grid-cols-[230px_1fr]" : ""
        }`}
      >
        {withSidebar && (
          <aside className="hidden h-fit space-y-3 rounded-2xl border border-slate-100 bg-white p-3 lg:block">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-full" />
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-xl" />
            ))}
          </aside>
        )}
        <div className="min-w-0 space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-8 w-56" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="space-y-3 rounded-2xl border border-slate-100 bg-white p-4"
              >
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-28" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <TableSkeleton rows={5} columns={5} />
          </div>
        </div>
      </div>
    </Loading>
  );
}

export function FormPageSkeleton() {
  return (
    <Loading label="Loading form" className="container max-w-4xl py-8">
      <div className="space-y-5 rounded-2xl border border-slate-100 bg-white p-5 sm:p-7">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-48" />
        </div>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        ))}
        <Skeleton className="h-11 w-36 rounded-full" />
      </div>
    </Loading>
  );
}

export function ProfileSkeleton() {
  return (
    <Loading label="Loading profile" className="container py-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <div className="h-fit space-y-2 rounded-2xl border border-gray-100 bg-white p-2">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-xl" />
          ))}
        </div>
        <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-11 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </Loading>
  );
}

/** Inline skeleton rendered inside the `/account` right-hand Outlet panel so Header & Sidebar never flash. */
export function AccountOutletSkeleton() {
  return (
    <Loading label="Loading account section" className="space-y-5">
      <div className="space-y-2 border-b border-gray-100 pb-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-3.5 w-72 max-w-full" />
      </div>
      <div className="space-y-3 pt-2">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-2xl" />
        ))}
      </div>
    </Loading>
  );
}

/** Generic fallback used by the root `loading.tsx` for any route without a tailored skeleton. */
export function PageSkeleton() {
  return (
    <Loading label="Loading page" className="container min-h-[60vh] py-10">
      <div className="space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-72 max-w-full" />
        <Skeleton className="h-3.5 w-96 max-w-full" />
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-40 w-full rounded-2xl" />
        ))}
      </div>
    </Loading>
  );
}

/** Compact inline status used while the authentication session is being resolved. */
export function AuthLoadingSkeleton() {
  return (
    <Loading label="Checking your session" className="container py-10">
      <div className="mx-auto w-full max-w-xl space-y-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-xs">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-4/5" />
        <Skeleton className="h-10 w-32 rounded-full" />
      </div>
    </Loading>
  );
}

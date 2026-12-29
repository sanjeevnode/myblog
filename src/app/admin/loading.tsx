import { Skeleton } from "@/components/ds/skeleton";
import { SiteHeader } from "@/components/layout/site-header";
import { cn, shell } from "@/lib/utils";

export default function AdminLoading() {
  return (
    <>
      <SiteHeader user={undefined} />
      <main id="main" className={cn(shell, "pb-14 pt-8")}>
        <Skeleton className="h-12 w-48" />
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="mt-12 h-64" />
        <Skeleton className="mt-12 h-64" />
      </main>
    </>
  );
}

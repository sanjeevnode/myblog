import { HeaderSkeleton, Skeleton } from "@/components/ds/skeleton";
import { pageShell } from "@/lib/utils";

export default function PostLoading() {
  return (
    <>
      <HeaderSkeleton />
      <main className={pageShell}>
        <div className="border-2 border-border shadow-panel">
          <div className="min-[1400px]:grid min-[1400px]:grid-cols-2 min-[1400px]:items-start min-[1400px]:gap-12 min-[1400px]:p-10">
            <Skeleton className="aspect-[2/1] w-full border-b-2 border-border min-[1400px]:aspect-[4/3] min-[1400px]:border-2" />
            <div className="space-y-4 p-6 sm:p-10 min-[1400px]:p-0">
              <Skeleton className="h-10 w-11/12" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
              <div className="space-y-3 pt-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            </div>
          </div>
          <div className="space-y-3 px-6 pb-10 sm:px-10 min-[1400px]:px-10">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className={i % 4 === 3 ? "h-4 w-2/3" : "h-4 w-full"} />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

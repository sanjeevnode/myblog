import { Skeleton } from "@/components/ds/skeleton";
import { SiteHeader } from "@/components/layout/site-header";
import { cn, shell } from "@/lib/utils";

export default function FeedLoading() {
  return (
    <>
      <SiteHeader user={undefined} />
      {/* Where the newest post stands before the first scroll, see .stage in globals.css. */}
      <main id="main" role="status" className={cn(shell, "min-h-[100svh] py-3 lg:pt-14")}>
        <span className="sr-only">Loading</span>
        <Skeleton className="mx-auto h-[49svh] lg:h-[73svh] lg:w-3/4" />
      </main>
    </>
  );
}

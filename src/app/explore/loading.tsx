import { RowsSkeleton, Skeleton } from "@/components/ds/skeleton";
import { SiteHeader } from "@/components/layout/site-header";
import { cn, shell } from "@/lib/utils";

export default function ExploreLoading() {
  return (
    <>
      <SiteHeader user={undefined} />
      <main id="main" className={cn(shell, "pb-14 pt-8 md:pt-14")}>
        <h1 className="text-[clamp(3rem,6vw,5rem)]">Search</h1>
        <Skeleton className="mb-[68px] mt-6 h-16" />
        <RowsSkeleton />
      </main>
    </>
  );
}

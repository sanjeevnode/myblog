import { RowsSkeleton, Skeleton } from "@/components/ds/skeleton";
import { SiteHeader } from "@/components/layout/site-header";
import { cn, shell } from "@/lib/utils";

export default function TopicLoading() {
  return (
    <>
      <SiteHeader user={undefined} />
      <main id="main" className="pb-14">
        <Skeleton className="h-[200px] md:h-[250px]" />
        <div className={cn(shell, "pt-3")}>
          <RowsSkeleton />
        </div>
      </main>
    </>
  );
}

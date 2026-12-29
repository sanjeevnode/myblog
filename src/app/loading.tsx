import { RowsSkeleton } from "@/components/ds/skeleton";
import { SiteHeader } from "@/components/layout/site-header";
import { cn, shell } from "@/lib/utils";

export default function FeedLoading() {
  return (
    <>
      <SiteHeader user={undefined} />
      <main id="main" className={cn(shell, "py-3 pb-14")}>
        <RowsSkeleton withLead />
      </main>
    </>
  );
}

import { Skeleton } from "@/components/ds/skeleton";
import { SiteHeader } from "@/components/layout/site-header";

export default function PostLoading() {
  return (
    <>
      <SiteHeader user={undefined} />
      <main id="main" role="status">
        <span className="sr-only">Loading the post</span>
        <Skeleton className="h-[420px] md:h-[460px]" />
        <div className="mx-auto max-w-[728px] space-y-4 px-3 pb-14 pt-9 sm:px-6 md:pt-14">
          {["w-3/5", "w-full", "w-full", "w-4/5", "w-full", "w-11/12", "w-2/3"].map((w, i) => (
            <Skeleton key={i} className={`h-6 ${w}`} />
          ))}
        </div>
      </main>
    </>
  );
}

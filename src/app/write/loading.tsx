import { Skeleton } from "@/components/ds/skeleton";
import { SiteHeader } from "@/components/layout/site-header";

export default function WriteLoading() {
  return (
    <>
      <SiteHeader user={undefined} />
      <main id="main" className="mx-auto w-full max-w-[1000px] px-3 pb-14 pt-8 sm:px-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="mt-6 h-20" />
        <Skeleton className="mt-6 h-48" />
        <Skeleton className="mt-6 h-96" />
      </main>
    </>
  );
}

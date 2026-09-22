import { HeaderSkeleton, PostCardSkeleton, Skeleton } from "@/components/ds/skeleton";
import { pageShell } from "@/lib/utils";

export default function FeedLoading() {
  return (
    <>
      <HeaderSkeleton />
      <main className={pageShell}>
        <Skeleton className="h-10 w-56" />
        <div className="mt-8 flex gap-6">
          <div className="min-w-0 flex-1 space-y-6">
            <PostCardSkeleton />
            <PostCardSkeleton withImage={false} />
          </div>
          <div className="hidden min-w-0 flex-1 space-y-6 sm:block">
            <PostCardSkeleton withImage={false} />
            <PostCardSkeleton />
          </div>
          <div className="hidden min-w-0 flex-1 space-y-6 min-[1400px]:block">
            <PostCardSkeleton />
            <PostCardSkeleton withImage={false} />
          </div>
          <div className="hidden min-w-0 flex-1 space-y-6 min-[1400px]:block">
            <PostCardSkeleton withImage={false} />
            <PostCardSkeleton />
          </div>
        </div>
      </main>
    </>
  );
}

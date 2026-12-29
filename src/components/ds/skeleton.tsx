import { cn } from "@/lib/utils";

/** Grey block that holds the place of something still loading. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-[#e4e4e4]", className)} />;
}

/** The same shape as PostRows, so nothing jumps when the posts arrive. */
export function RowsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">Loading posts</span>
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-[350px] flex-[1_1_260px]" />
        <Skeleton className="h-[350px] flex-[1.7_1_420px]" />
        <Skeleton className="h-[350px] flex-[1.2_1_300px]" />
      </div>
    </div>
  );
}

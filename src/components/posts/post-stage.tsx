import { Skeleton } from "@/components/ds/skeleton";
import { FitTile } from "@/components/posts/fit-tile";
import type { PostSummary } from "@/lib/posts/types";
import { cn, shell } from "@/lib/utils";

export const STAGE_SIZE = 9;
/** Phones have room for five; the page shows the other four right below the stage. */
export const STAGE_SIZE_PHONE = 5;

// The wide, low places of the grid, where the cover goes beside the title. See .stage in globals.css.
const LOW = new Set([1, 2, 6, 7]);

/**
 * The opening of the home page: nine posts fill the first screen, an ink roller prints
 * their colours once, and a post grows when the reader points at it. All of it is CSS.
 */
export function PostStage({ posts }: { posts: PostSummary[] }) {
  return (
    <div className={cn(shell, "stage")}>
      {posts.map((post, i) => (
        <FitTile key={post.id} post={post} lead={i === 0} low={LOW.has(i)} priority={i < STAGE_SIZE_PHONE} />
      ))}
    </div>
  );
}

/** The same grid in the grey the roller starts from. */
export function StageSkeleton() {
  return (
    <div className={cn(shell, "stage")}>
      {Array.from({ length: STAGE_SIZE }, (_, i) => (
        <Skeleton key={i} className="bg-muted" />
      ))}
    </div>
  );
}

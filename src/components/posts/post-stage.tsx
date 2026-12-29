import { FitTile } from "@/components/posts/fit-tile";
import type { PostSummary } from "@/lib/posts/types";

export const STAGE_SIZE = 9;
/** Phones have room for five; the page shows the other four right below the stage. */
export const STAGE_SIZE_PHONE = 5;

// The wide, low places of the grid, where the cover goes beside the title. See .stage in globals.css.
const LOW = new Set([1, 2, 6, 7]);

/**
 * The opening of the home page. The newest post fills the screen, and while the
 * reader scrolls it shrinks and the next eight fly in around it. The movement is
 * CSS only; without it (old browser, less motion) this is the finished grid.
 */
export function PostStage({ posts }: { posts: PostSummary[] }) {
  return (
    <div className="stage-track">
      <div className="stage-window">
        <div className="stage mx-auto w-full max-w-[2400px] px-3 sm:px-6">
          {posts.map((p) => (
            <span key={p.id} aria-hidden />
          ))}
          {posts.map((post, i) => (
            <FitTile key={post.id} post={post} lead={i === 0} low={LOW.has(i)} />
          ))}
        </div>
      </div>
    </div>
  );
}

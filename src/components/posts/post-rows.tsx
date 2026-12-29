import { PostTile } from "@/components/posts/post-tile";
import type { PostSummary } from "@/lib/posts/types";

// Widths change from row to row, so a long page does not turn into a grid of equal boxes.
const ROWS = [
  ["1 1 260px", "1.7 1 420px", "1.2 1 300px"],
  ["1.7 1 420px", "1 1 280px", "1.2 1 320px"],
  ["1.2 1 320px", "1 1 280px", "1.7 1 420px"],
];

function inThrees(posts: PostSummary[]) {
  return Array.from({ length: Math.ceil(posts.length / 3) }, (_, i) => posts.slice(i * 3, i * 3 + 3));
}

/** `below` is for rows that start under something else, so their covers can load late. */
export function PostRows({ posts, withLead, below }: { posts: PostSummary[]; withLead?: boolean; below?: boolean }) {
  const [lead, ...beside] = withLead ? posts.slice(0, 3) : [];
  return (
    <div className="flex flex-col gap-3">
      {lead && (
        <div className="flex flex-wrap gap-3">
          <PostTile post={lead} shape="lead" flex="2 1 620px" priority />
          {beside.length > 0 && (
            <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
              {beside.map((p) => (
                <PostTile key={p.id} post={p} shape="side" flex="1 1 auto" priority />
              ))}
            </div>
          )}
        </div>
      )}
      {inThrees(withLead ? posts.slice(3) : posts).map((row, r) => (
        <div key={row[0].id} className="flex flex-wrap gap-3">
          {row.map((p, i) => (
            <PostTile key={p.id} post={p} flex={ROWS[r % ROWS.length][i]} priority={!withLead && !below && r === 0} />
          ))}
        </div>
      ))}
    </div>
  );
}

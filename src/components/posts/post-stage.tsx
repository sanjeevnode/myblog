import Link from "next/link";
import { Cover } from "@/components/posts/cover";
import { topicOf, topicStyle } from "@/lib/posts/topics";
import type { PostSummary } from "@/lib/posts/types";
import { cn } from "@/lib/utils";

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
        <div className="stage mx-auto w-full max-w-[1760px] px-3 sm:px-6">
          {posts.map((p) => (
            <span key={p.id} aria-hidden />
          ))}
          {posts.map((post, i) => {
            const topic = topicOf(post);
            const lead = i === 0;
            return (
              <Link
                key={post.id}
                href={`/post/${post.id}`}
                style={topicStyle(topic)}
                className={cn("tile group flex min-w-0 flex-col bg-topic", LOW.has(i) && "lg:flex-row")}
              >
                <div
                  className={cn(
                    "min-w-0 p-3 sm:p-4",
                    lead ? "flex flex-col items-start gap-4 p-4 sm:p-6 lg:gap-6 lg:p-8" : "lg:p-5",
                    LOW.has(i) && post.coverImageUrl && "lg:flex-[1.15]"
                  )}
                >
                  <h2
                    className={cn(
                      lead ? "stage-title-lead" : post.coverImageUrl ? "stage-title" : "stage-title-bare",
                      "max-w-full underline decoration-transparent decoration-[0.08em] underline-offset-[0.12em] group-hover:decoration-current"
                    )}
                  >
                    {post.title}
                    <span className="sr-only">, {topic.name}</span>
                  </h2>
                  {lead && (
                    <span className="inline-flex min-h-12 items-center bg-black px-5 text-lg font-bold text-white">
                      Read, {post.minutes} {post.minutes === 1 ? "minute" : "minutes"}
                    </span>
                  )}
                </div>
                {post.coverImageUrl && (
                  <Cover
                    src={post.coverImageUrl}
                    sizes={lead ? "(min-width: 1024px) 75vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                    priority={lead}
                    className="min-h-0 min-w-0 flex-1"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

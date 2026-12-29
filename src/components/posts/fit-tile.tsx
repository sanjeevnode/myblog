import Link from "next/link";
import { Cover } from "@/components/posts/cover";
import { topicOf, topicStyle } from "@/lib/posts/topics";
import type { PostSummary } from "@/lib/posts/types";
import { cn } from "@/lib/utils";

/**
 * A post that fills whatever box its parent gives it: the title grows and shrinks with
 * the box and the cover takes the rest. `low` is for wide, flat boxes, where the cover
 * goes beside the title. PostTile is the one that sets its own height.
 */
export function FitTile({
  post,
  lead,
  low,
  priority,
  className,
}: {
  post: PostSummary;
  lead?: boolean;
  low?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const topic = topicOf(post);
  return (
    <Link
      href={`/post/${post.id}`}
      style={topicStyle(topic)}
      className={cn("tile tile-fit group flex min-w-0 flex-col bg-topic", low && "tile-low lg:flex-row", className)}
    >
      <div
        className={cn(
          "min-w-0 p-3 sm:p-4",
          lead ? "flex flex-col items-start gap-4 p-4 sm:p-6 lg:gap-6 lg:p-8" : "lg:p-5",
          low && post.coverImageUrl && "lg:flex-[1.15]"
        )}
      >
        <h2
          className={cn(
            lead ? "fit-title-lead" : post.coverImageUrl ? "fit-title" : "fit-title-bare",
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
          sizes={lead ? "(min-width: 1024px) 75vw, 100vw" : "(min-width: 1024px) 28vw, 50vw"}
          priority={priority}
          className="min-h-0 min-w-0 flex-1"
        />
      )}
    </Link>
  );
}

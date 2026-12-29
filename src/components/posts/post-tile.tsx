import Link from "next/link";
import { Cover } from "@/components/posts/cover";
import { topicOf, topicStyle } from "@/lib/posts/topics";
import type { PostSummary } from "@/lib/posts/types";
import { cn } from "@/lib/utils";

type Shape = "lead" | "stack" | "side";

const SIZES: Record<Shape, string> = {
  lead: "(min-width: 1100px) 66vw, 100vw",
  stack: "(min-width: 1100px) 45vw, 100vw",
  side: "(min-width: 1100px) 20vw, 50vw",
};

/**
 * One post as a block of its topic's colour. `stack` puts the cover below the
 * title, `side` beside it. A post without a cover is type only, set larger.
 */
export function PostTile({
  post,
  shape = "stack",
  flex,
  priority,
}: {
  post: PostSummary;
  shape?: Shape;
  flex: string;
  priority?: boolean;
}) {
  const topic = topicOf(post);
  const cover = post.coverImageUrl;
  const side = shape === "side" && cover;

  return (
    <Link
      href={`/post/${post.id}`}
      style={{ ...topicStyle(topic), flex }}
      className={cn(
        "tile group flex min-w-0 bg-topic",
        side ? "flex-row" : "flex-col justify-between",
        shape === "lead" && "min-h-[480px] xl:min-h-[560px]",
        shape === "stack" && "min-h-[300px] md:min-h-[350px]",
        shape === "side" && "min-h-[200px] md:min-h-[274px]"
      )}
    >
      <div
        className={cn(
          "min-w-0",
          side && "flex-[1.15] p-5 md:p-[22px]",
          shape === "stack" && "p-5 md:p-[22px]",
          shape === "side" && !cover && "p-5 md:p-[22px]",
          shape === "lead" && "flex flex-col items-start gap-6 p-5 pb-6 md:p-8"
        )}
      >
        <h2
          className={cn(
            shape === "lead" ? "tile-title-lead" : !cover ? "tile-title-bare" : side ? "tile-title-side" : "tile-title-stack",
            "max-w-full underline decoration-transparent decoration-[0.08em] underline-offset-[0.12em] group-hover:decoration-current"
          )}
        >
          {post.title}
          <span className="sr-only">, {topic.name}</span>
        </h2>
        {shape === "lead" && (
          <span className="inline-flex min-h-14 items-center bg-black px-6 text-lg font-bold text-white">
            Read, {post.minutes} {post.minutes === 1 ? "minute" : "minutes"}
          </span>
        )}
      </div>
      {cover && (
        <Cover
          src={cover}
          sizes={SIZES[shape]}
          priority={priority}
          className={cn(
            side && "flex-1",
            shape === "stack" && "h-[clamp(150px,42cqi,230px)]",
            shape === "lead" && "min-h-[210px] flex-1"
          )}
        />
      )}
    </Link>
  );
}

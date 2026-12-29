import Link from "next/link";
import { TOPICS, topicStyle } from "@/lib/posts/topics";
import { cn } from "@/lib/utils";

/** The six topics in their colours. Doubles as the key to what each colour means. */
export function TopicBar({
  current,
  label = "Topics",
  className,
  linkClassName,
}: {
  current?: string;
  label?: string;
  className?: string;
  linkClassName?: string;
}) {
  return (
    <nav aria-label={label} className={cn("grid", className)}>
      {TOPICS.map((t) => (
        <Link
          key={t.slug}
          href={`/topic/${t.slug}`}
          style={topicStyle(t)}
          aria-current={t.slug === current ? "page" : undefined}
          className={cn(
            "flex min-h-14 items-center bg-topic px-6 font-heading text-lg font-semibold decoration-[3px] underline-offset-[5px] hover:underline focus-visible:relative focus-visible:z-10",
            t.slug === current && "underline",
            linkClassName
          )}
        >
          {t.name}
        </Link>
      ))}
    </nav>
  );
}

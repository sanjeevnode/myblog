import { postSections } from "@/lib/posts/types";

/**
 * The post as a map: one block per section, as tall as the section is long, filling
 * with a soft tone of the topic's colour while the reader scrolls (.post-map in globals.css, no script).
 */
export function PostMap({ sections }: { sections: ReturnType<typeof postSections> }) {
  if (!sections.some((s) => s.text)) return null;
  return (
    <nav aria-label="In this post" className="post-map sticky top-6 flex h-[calc(100svh-3rem)] max-h-[1100px] flex-col">
      <div aria-hidden className="post-map-fill" />
      {sections.map(
        (s, i) =>
          s.text && (
            <a
              key={i}
              href={`#part-${i + 1}`}
              style={{ flexGrow: Math.max(s.words, 1) }}
              className="relative flex basis-auto border-t border-black px-4 pb-4 pt-3 font-heading font-bold decoration-[3px] underline-offset-4 first-of-type:border-t-0 hover:underline focus-visible:z-10"
            >
              {s.text}
            </a>
          )
      )}
    </nav>
  );
}

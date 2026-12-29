import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { searchPosts } from "@/lib/posts/queries";
import { pageOf } from "@/lib/posts/types";
import { PostRows } from "@/components/posts/post-rows";
import { Pager } from "@/components/posts/pager";
import { SiteHeader } from "@/components/layout/site-header";
import { TopicBar } from "@/components/layout/topic-bar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn, shell } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { q?: string; tag?: string; sort?: string; page?: string };

export const metadata: Metadata = {
  title: "Search",
  description: "Find a post by word, or pick a topic.",
  alternates: { canonical: "/explore" },
};

// An address like ?q=a&q=b gives a list; only the first value counts.
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export default async function ExplorePage({ searchParams }: { searchParams: Params }) {
  const q = first(searchParams.q);
  const tag = first(searchParams.tag);
  const sort = first(searchParams.sort) === "engagement" ? "engagement" : "latest";

  const [user, posts] = await Promise.all([getCurrentUser(), searchPosts({ q, tag, sort })]);
  const { page, items, hasOlder } = pageOf(posts, first(searchParams.page));

  const href = (change: { sort?: string; tag?: string; page?: number }) => {
    const next = { q, tag, sort: sort === "latest" ? undefined : sort, ...change };
    const p = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) p.set(key, String(value));
    return p.size ? `/explore?${p}` : "/explore";
  };

  const about = [q && `with “${q}”`, tag && `tagged ${tag}`].filter(Boolean).join(", ");
  const count = `${posts.length || "No"} ${posts.length === 1 ? "post" : "posts"} ${about}`.trim();

  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className={cn(shell, "pb-14 pt-8 md:pt-14")}>
        <h1 className="text-[clamp(3rem,6vw,5rem)]">Search</h1>
        <form role="search" method="GET" action="/explore" className="mt-6 flex flex-wrap gap-3">
          <Input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            aria-label="Search posts"
            placeholder="A word, like battery or password"
            className="min-h-16 flex-[1_1_300px] text-xl"
          />
          {tag && <input type="hidden" name="tag" value={tag} />}
          {sort !== "latest" && <input type="hidden" name="sort" value={sort} />}
          <Button type="submit" variant="solid" size="xl" className="flex-[0_1_160px]">Search</Button>
        </form>

        <div className="mb-3 mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
          <p role="status">
            {count}
            {tag && (
              <>
                {" "}
                <Link href={href({ tag: undefined })} className="underline underline-offset-4">Show all tags</Link>
              </>
            )}
          </p>
          <nav aria-label="Order" className="flex gap-6">
            {([["latest", "Newest"], ["engagement", "Most popular"]] as const).map(([key, label]) => (
              <Link
                key={key}
                href={href({ sort: key === "latest" ? undefined : key })}
                aria-current={sort === key ? "true" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center decoration-[3px] underline-offset-[5px] hover:underline",
                  sort === key && "font-bold underline"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {items.length === 0 ? (
          <div className="py-8">
            <p className="max-w-[40ch] text-2xl leading-snug">
              {posts.length > 0
                ? "There are no more posts in this list."
                : "Try one shorter word, or pick a topic."}
            </p>
            <TopicBar label="Pick a topic" className="mt-8 gap-3 sm:grid-cols-2 lg:grid-cols-3" linkClassName="min-h-24 text-2xl" />
          </div>
        ) : (
          <>
            <PostRows posts={items} />
            <Pager page={page} hasOlder={hasOlder} href={(n) => href({ page: n })} />
          </>
        )}
      </main>
    </>
  );
}

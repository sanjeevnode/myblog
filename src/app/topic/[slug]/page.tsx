import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getPostIndex } from "@/lib/posts/queries";
import { topicBySlug, topicOf, topicStyle } from "@/lib/posts/topics";
import { pageOf } from "@/lib/posts/types";
import { PostRows } from "@/components/posts/post-rows";
import { Pager } from "@/components/posts/pager";
import { SiteHeader } from "@/components/layout/site-header";
import { cn, shell } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string }; searchParams: { page?: string } };

const hrefFor = (slug: string) => (page?: number) => `/topic/${slug}${page ? `?page=${page}` : ""}`;

export function generateMetadata({ params, searchParams }: Props): Metadata {
  const topic = topicBySlug(params.slug);
  if (!topic) notFound(); // here too, so the answer is a real 404 and not a streamed page
  const { page } = pageOf([], searchParams.page);
  return {
    title: topic.name,
    description: topic.blurb,
    alternates: { canonical: hrefFor(topic.slug)(page > 1 ? page : undefined) },
  };
}

export default async function TopicPage({ params, searchParams }: Props) {
  const topic = topicBySlug(params.slug);
  if (!topic) notFound();

  const [user, all] = await Promise.all([getCurrentUser(), getPostIndex()]);
  const href = hrefFor(topic.slug);
  const { page, items, hasOlder } = pageOf(all.filter((p) => topicOf(p).slug === topic.slug), searchParams.page);

  return (
    <>
      <SiteHeader user={user} topic={topic.slug} />
      <main id="main" className="pb-14">
        <div style={topicStyle(topic)} className="bg-topic">
          <div className={cn(shell, "flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pb-8 pt-10 md:pb-10 md:pt-20")}>
            <h1 className="text-[clamp(3rem,8.5vw,8rem)]">{topic.name}</h1>
            <p className="max-w-[26ch] pb-1 text-xl md:text-2xl md:leading-snug">{topic.blurb}</p>
          </div>
        </div>
        <div className={cn(shell, "pt-3")}>
          {items.length === 0 && (
            <p className="py-16 text-2xl">
              {page > 1 ? "There are no posts this far back. " : "No posts on this topic yet. "}
              <Link href={page > 1 ? href() : "/"} className="underline underline-offset-4">Go to the newest posts</Link>
            </p>
          )}
          <PostRows posts={items} />
          {items.length > 0 && <Pager page={page} hasOlder={hasOlder} href={href} />}
        </div>
      </main>
    </>
  );
}

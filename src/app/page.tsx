import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { getPostIndex } from "@/lib/posts/queries";
import { pageOf } from "@/lib/posts/types";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { PostRows } from "@/components/posts/post-rows";
import { PostStage, STAGE_SIZE, STAGE_SIZE_PHONE } from "@/components/posts/post-stage";
import { Pager } from "@/components/posts/pager";
import { SiteHeader } from "@/components/layout/site-header";
import { cn, shell } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { searchParams: { page?: string } };

const href = (page?: number) => (page ? `/?page=${page}` : "/");

export function generateMetadata({ searchParams }: Props): Metadata {
  const { page } = pageOf([], searchParams.page);
  return { alternates: { canonical: href(page > 1 ? page : undefined) } };
}

export default async function HomePage({ searchParams }: Props) {
  const [user, posts] = await Promise.all([getCurrentUser(), getPostIndex()]);
  const { page, items, hasOlder } = pageOf(posts, searchParams.page);
  const opening = page === 1 && items.length >= STAGE_SIZE;

  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className="pb-14">
        <h1 className="sr-only">
          {SITE_NAME}. {SITE_DESCRIPTION}
        </h1>
        {opening && <PostStage posts={items.slice(0, STAGE_SIZE)} />}
        <div className={cn(shell, !opening && "pt-3")}>
          {items.length === 0 && (
            <p className="py-16 text-2xl">
              {page > 1 ? "There are no posts this far back. " : "No posts yet."}
              {page > 1 && <Link href="/" className="underline underline-offset-4">Go to the newest posts</Link>}
            </p>
          )}
          {opening && (
            <div className="mb-3 lg:hidden">
              <PostRows posts={items.slice(STAGE_SIZE_PHONE, STAGE_SIZE)} below />
            </div>
          )}
          <PostRows posts={opening ? items.slice(STAGE_SIZE) : items} withLead={page === 1 && !opening} below={opening} />
          {items.length > 0 && <Pager page={page} hasOlder={hasOlder} href={href} />}
        </div>
      </main>
    </>
  );
}

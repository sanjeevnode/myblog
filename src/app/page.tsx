import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { getPostIndex } from "@/lib/posts/queries";
import { pageOf } from "@/lib/posts/types";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { PostRows } from "@/components/posts/post-rows";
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

  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className={cn(shell, "py-3 pb-14")}>
        <h1 className="sr-only">
          {SITE_NAME}. {SITE_DESCRIPTION}
        </h1>
        {items.length === 0 && (
          <p className="py-16 text-2xl">
            {page > 1 ? "There are no posts this far back. " : "No posts yet."}
            {page > 1 && <Link href="/" className="underline underline-offset-4">Go to the newest posts</Link>}
          </p>
        )}
        <PostRows posts={items} withLead={page === 1} />
        {items.length > 0 && <Pager page={page} hasOlder={hasOlder} href={href} />}
      </main>
    </>
  );
}

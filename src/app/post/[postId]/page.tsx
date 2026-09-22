import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { getPost } from "@/lib/posts/queries";
import { getComments, hasLiked } from "@/lib/engagement/queries";
import { isEmptyDoc, splitLeadParagraph } from "@/lib/posts/types";
import { PostContent } from "@/components/posts/post-content";
import { EngagementBar } from "@/components/posts/engagement-bar";
import { CommentsSection } from "@/components/posts/comments-section";
import { SiteHeader } from "@/components/layout/site-header";
import { Panel } from "@/components/ds/panel";
import { Button } from "@/components/ui/button";
import { DeletePostButton } from "@/components/posts/delete-post-button";
import { cn, pageShell } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PostPage({
  params,
}: {
  params: { postId: string };
}) {
  const [user, post] = await Promise.all([
    getCurrentUser(),
    getPost(params.postId),
  ]);
  if (!post || !post.published) notFound();

  const [comments, liked, admin] = await Promise.all([
    getComments(post.id),
    hasLiked(post.id, user?.uid),
    isAdmin(user),
  ]);
  const isOwner = user?.uid === post.authorId;
  const hasCover = Boolean(post.coverImageUrl);
  const { lead, rest } = hasCover
    ? splitLeadParagraph(post.content)
    : { lead: null, rest: post.content };

  return (
    <>
      <SiteHeader user={user} />
      <main className={pageShell}>
        <Panel>
          <article className={cn(hasCover ? "min-[1400px]:p-10" : "p-6 sm:p-10")}>
            <div
              className={cn(
                hasCover &&
                  "min-[1400px]:grid min-[1400px]:grid-cols-2 min-[1400px]:items-start min-[1400px]:gap-12"
              )}
            >
              {hasCover && (
                <div className="relative aspect-[2/1] w-full border-b-2 border-border min-[1400px]:aspect-[4/3] min-[1400px]:border-2">
                  <Image
                    src={post.coverImageUrl!}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                    priority
                  />
                </div>
              )}
              <header className={cn(hasCover && "p-6 sm:p-10 min-[1400px]:p-0")}>
                <h1 className="text-4xl font-bold leading-tight">{post.title}</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {post.authorName} ·{" "}
                  {new Date(post.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                {post.tags.length > 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {post.tags.map((t) => `#${t}`).join("  ")}
                  </p>
                )}
                {(isOwner || admin) && (
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" render={<Link href={`/post/${post.id}/edit`} />}>
                      Edit
                    </Button>
                    <DeletePostButton postId={post.id} />
                  </div>
                )}
                {lead && (
                  <div className="mt-6">
                    <PostContent content={lead} />
                  </div>
                )}
              </header>
            </div>

            {!isEmptyDoc(rest) && (
              <div
                className={cn(
                  hasCover
                    ? "px-6 pb-0 sm:px-10 min-[1400px]:mt-10 min-[1400px]:px-0"
                    : "mt-8"
                )}
              >
                <PostContent content={rest} />
              </div>
            )}

            <div
              className={cn(
                "mt-10",
                hasCover && "px-6 pb-6 sm:px-10 sm:pb-10 min-[1400px]:px-0 min-[1400px]:pb-0"
              )}
            >
              <EngagementBar
                postId={post.id}
                likeCount={post.likeCount}
                commentCount={post.commentCount}
                liked={liked}
                signedIn={!!user}
              />
              <CommentsSection
                postId={post.id}
                comments={comments}
                currentUid={user?.uid ?? null}
                isPostOwner={isOwner}
                isAdminUser={admin}
              />
            </div>
          </article>
        </Panel>
      </main>
    </>
  );
}

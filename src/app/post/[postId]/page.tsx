import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { getPost, getPostIndex } from "@/lib/posts/queries";
import { getComments, hasLiked } from "@/lib/engagement/queries";
import { topicOf, topicStyle } from "@/lib/posts/topics";
import { postSections, readMinutes } from "@/lib/posts/types";
import { cloudinary } from "@/lib/image-loader";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Cover } from "@/components/posts/cover";
import { PostContent } from "@/components/posts/post-content";
import { FitTile } from "@/components/posts/fit-tile";
import { PostMap } from "@/components/posts/post-map";
import { EngagementBar } from "@/components/posts/engagement-bar";
import { CommentsSection } from "@/components/posts/comments-section";
import { SiteHeader } from "@/components/layout/site-header";
import { buttonVariants } from "@/components/ui/button";
import { DeletePostButton } from "@/components/posts/delete-post-button";
import { cn, formatDate, shell } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { postId: string } };

const shareImage = (cover: string | null) =>
  cover && cloudinary(cover, "c_fill,g_center,w_1200,h_630/f_jpg,q_auto");

// Next runs this for every tile that scrolls into view, so it reads the cached list, not the database.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = (await getPostIndex()).find((p) => p.id === params.postId);
  if (!post) return {};
  const image = shareImage(post.coverImageUrl);
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/post/${post.id}` },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url: `/post/${post.id}`,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.createdAt,
      authors: [post.authorName],
      images: image ? [{ url: image, width: 1200, height: 630 }] : [],
    },
    twitter: { card: image ? "summary_large_image" : "summary" },
  };
}

export default async function PostPage({ params }: Props) {
  const [user, post] = await Promise.all([getCurrentUser(), getPost(params.postId)]);
  if (!post || !post.published) notFound();

  const [comments, liked, admin, index] = await Promise.all([
    getComments(post.id),
    hasLiked(post.id, user?.uid),
    isAdmin(user),
    getPostIndex(),
  ]);
  const isOwner = user?.uid === post.authorId;
  const topic = topicOf(post);
  const minutes = readMinutes(post.content);
  const sections = postSections(post.content);
  const others = index.filter((p) => p.id !== post.id);
  const next = others.filter((p) => topicOf(p).slug === topic.slug).concat(others).slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.authorName },
    image: shareImage(post.coverImageUrl) ?? undefined,
    mainEntityOfPage: `${SITE_URL}/post/${post.id}`,
  };

  return (
    <>
      <SiteHeader user={user} topic={topic.slug} />
      <main id="main" style={topicStyle(topic)}>
        <script
          type="application/ld+json"
          // "<" is escaped so a title can never close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
        />
        <header className="flex flex-wrap bg-topic">
          <div
            className={cn(
              "flex min-w-0 flex-[1_1_480px] flex-col justify-between gap-8 px-3 pb-6 pt-7 sm:px-6 md:gap-10 md:pb-8 md:pt-10",
              !post.coverImageUrl && "md:min-h-[400px]"
            )}
          >
            <h1
              className={cn(
                "[overflow-wrap:break-word] hyphens-auto",
                post.coverImageUrl
                  ? "text-[clamp(2.625rem,4.9vw,4.75rem)]"
                  : "text-[clamp(2.75rem,7.4vw,9rem)]"
              )}
            >
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p>
                <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>, a {minutes} minute read by{" "}
                {post.authorName}
              </p>
              {(isOwner || admin) && (
                <div className="flex gap-3">
                  <Link href={`/post/${post.id}/edit`} className={buttonVariants()}>Edit</Link>
                  <DeletePostButton postId={post.id} />
                </div>
              )}
            </div>
          </div>
          {post.coverImageUrl && (
            <Cover
              src={post.coverImageUrl}
              sizes="(min-width: 1000px) 50vw, 100vw"
              priority
              className="min-h-[230px] min-w-0 flex-[1_1_480px] md:min-h-[460px]"
            />
          )}
        </header>

        {/* Wide screens: the map of the post on the left, the text, the next posts on the right. */}
        <div className={cn(shell, "post-columns grid gap-x-8 gap-y-14 pb-14 pt-9 md:pt-14 xl:gap-x-12")}>
          <div className="hidden xl:block">
            <PostMap sections={sections} />
          </div>
          <article className="mx-auto w-full min-w-0 max-w-[42.5rem] min-[1700px]:max-w-[46rem]">
            <div className="post-text">
              <PostContent content={post.content} />
            </div>
            <EngagementBar postId={post.id} likeCount={post.likeCount} liked={liked} signedIn={!!user} />
            <CommentsSection
              postId={post.id}
              comments={comments}
              currentUid={user?.uid ?? null}
              isPostOwner={isOwner}
              isAdminUser={admin}
            />
          </article>
          {next.length > 0 && (
            <aside
              aria-labelledby="next"
              className="lg:sticky lg:top-6 lg:flex lg:h-[calc(100svh-3rem)] lg:max-h-[1100px] lg:flex-col"
            >
              <h2 id="next" className="mb-4 text-3xl lg:mb-3 lg:text-2xl">Read next</h2>
              <div className="flex flex-wrap gap-3 lg:min-h-0 lg:flex-1 lg:flex-col lg:flex-nowrap">
                {next.map((p) => (
                  <FitTile key={p.id} post={p} className="h-[300px] flex-[1_1_300px] lg:h-auto lg:min-h-0 lg:flex-1" />
                ))}
              </div>
            </aside>
          )}
        </div>
      </main>
    </>
  );
}

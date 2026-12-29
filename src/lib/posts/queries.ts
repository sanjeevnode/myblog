import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { adminDb } from "@/lib/firebase/admin";
import { firstParagraph, plainText, readMinutes, type Post, type PostSummary } from "@/lib/posts/types";

function toPost(id: string, data: FirebaseFirestore.DocumentData): Post {
  let content: object = {};
  try {
    content = typeof data.content === "string" ? JSON.parse(data.content) : data.content ?? {};
  } catch {
    content = {};
  }
  return {
    id,
    authorId: data.authorId,
    authorName: data.authorName ?? "",
    title: data.title ?? "",
    content,
    coverImageUrl: data.coverImageUrl ?? null,
    tags: data.tags ?? [],
    published: data.published !== false,
    likeCount: data.likeCount ?? 0,
    commentCount: data.commentCount ?? 0,
    createdAt: data.createdAt?.toDate?.()?.toISOString() ?? new Date(0).toISOString(),
    updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? new Date(0).toISOString(),
  };
}

// Firestore's free tier is 50k reads a day and every page view is dynamic. Vercel shares
// this cache between servers, and every write calls revalidateTag(POSTS_TAG).
export const POSTS_TAG = "posts";
const CACHE = { tags: [POSTS_TAG], revalidate: 6 * 60 * 60 };

const newestPublished = () =>
  adminDb.collection("posts").where("published", "==", true).orderBy("createdAt", "desc");

/** Every published post, newest first, without its text. */
// shortcut: Next refuses to cache more than 2 MB, about 3,000 posts of this size; split by year before then.
export const getPostIndex = cache(
  unstable_cache(
    async (): Promise<PostSummary[]> => {
      const snap = await newestPublished().get();
      return snap.docs.map((d) => {
        const p = toPost(d.id, d.data());
        const excerpt = firstParagraph(p.content);
        return {
          id: p.id,
          title: p.title,
          tags: p.tags,
          coverImageUrl: p.coverImageUrl,
          authorName: p.authorName,
          createdAt: p.createdAt,
          likeCount: p.likeCount,
          commentCount: p.commentCount,
          minutes: readMinutes(p.content),
          excerpt: excerpt.length > 160 ? excerpt.slice(0, 159).trimEnd() + "…" : excerpt,
        };
      });
    },
    ["post-index"],
    CACHE
  )
);

/** Full text of the 60 newest posts, for search only. */
const getRecentTexts = unstable_cache(
  async () => {
    const snap = await newestPublished().limit(60).get();
    return snap.docs.map((d) => ({ id: d.id, text: plainText(toPost(d.id, d.data()).content).toLowerCase() }));
  },
  ["recent-texts"],
  CACHE
);

/** Read once per request, although the page and its metadata both ask for it. */
export const getPost = cache(async (postId: string): Promise<Post | null> => {
  const snap = await adminDb.doc(`posts/${postId}`).get();
  if (!snap.exists) return null;
  return toPost(snap.id, snap.data()!);
});

/** Looks in the title, tags and opening of every post, and in the full text of the 60 newest. */
export async function searchPosts(opts: { q?: string; tag?: string; sort?: "latest" | "engagement" }) {
  let posts = await getPostIndex();

  const tag = opts.tag?.trim().toLowerCase();
  if (tag) posts = posts.filter((p) => p.tags.includes(tag));

  const q = opts.q?.trim().toLowerCase();
  if (q) {
    const inText = new Set((await getRecentTexts()).filter((p) => p.text.includes(q)).map((p) => p.id));
    posts = posts.filter(
      (p) => inText.has(p.id) || [p.title, p.excerpt, ...p.tags].some((s) => s.toLowerCase().includes(q))
    );
  }
  if (opts.sort === "engagement") {
    posts = [...posts].sort((a, b) => b.likeCount + b.commentCount - (a.likeCount + a.commentCount));
  }
  return posts;
}

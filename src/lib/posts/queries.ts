import "server-only";
import { adminDb } from "@/lib/firebase/admin";
import type { Post } from "@/lib/posts/types";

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

// Firestore free tier is 50k reads/day and every page view is dynamic, so
// identical queries share a short server-side cache instead of re-reading.
const CACHE_TTL_MS = 60_000;
const cache = new Map<string, { at: number; value: unknown }>();

async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value as T;
  const value = await fn();
  cache.set(key, { at: Date.now(), value });
  return value;
}

export async function getFeedPosts(opts: { limit?: number; cursor?: string } = {}) {
  const limit = Math.min(opts.limit ?? 10, 50);
  return cached(`feed:${limit}:${opts.cursor ?? ""}`, async () => {
    let q = adminDb
      .collection("posts")
      .where("published", "==", true)
      .orderBy("createdAt", "desc")
      .limit(limit + 1);
    if (opts.cursor) {
      const cursorSnap = await adminDb.doc(`posts/${opts.cursor}`).get();
      if (cursorSnap.exists) q = q.startAfter(cursorSnap);
    }
    const snap = await q.get();
    const posts = snap.docs.slice(0, limit).map((d) => toPost(d.id, d.data()));
    return {
      posts,
      nextCursor: snap.docs.length > limit ? posts[posts.length - 1]?.id ?? null : null,
    };
  });
}

export async function getPost(postId: string): Promise<Post | null> {
  const snap = await adminDb.doc(`posts/${postId}`).get();
  if (!snap.exists) return null;
  return toPost(snap.id, snap.data()!);
}

/**
 * Explore: fetch recent posts then filter/sort in memory. Fine for a personal
 * blog's scale; swap for a search service if the corpus grows.
 */
// ponytail: 60 docs covers a personal blog's explore page; move to a search
// service (or paginate) if the corpus outgrows it.
function recentPosts(): Promise<Post[]> {
  return cached("recent:60", async () => {
    const snap = await adminDb
      .collection("posts")
      .where("published", "==", true)
      .orderBy("createdAt", "desc")
      .limit(60)
      .get();
    return snap.docs.map((d) => toPost(d.id, d.data()));
  });
}

export async function searchPosts(opts: {
  q?: string;
  tag?: string;
  sort?: "latest" | "engagement";
}) {
  let posts = await recentPosts();

  if (opts.tag) posts = posts.filter((p) => p.tags.includes(opts.tag!.toLowerCase()));
  if (opts.q) {
    const needle = opts.q.toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        JSON.stringify(p.content).toLowerCase().includes(needle)
    );
  }
  if (opts.sort === "engagement") {
    posts.sort((a, b) => b.likeCount + b.commentCount - (a.likeCount + a.commentCount));
  }
  return posts;
}

export async function getAllTags(): Promise<string[]> {
  // Reuses the cached recent-posts read instead of a second 200-doc query.
  const tags = new Set<string>();
  for (const p of await recentPosts()) for (const t of p.tags) tags.add(t);
  return Array.from(tags).sort();
}

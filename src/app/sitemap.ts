import type { MetadataRoute } from "next";
import { getPostIndex } from "@/lib/posts/queries";
import { TOPICS } from "@/lib/posts/topics";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPostIndex();
  return [
    { url: SITE_URL, lastModified: posts[0]?.createdAt },
    ...TOPICS.map((t) => ({ url: `${SITE_URL}/topic/${t.slug}` })),
    ...posts.map((p) => ({ url: `${SITE_URL}/post/${p.id}`, lastModified: p.createdAt })),
  ];
}

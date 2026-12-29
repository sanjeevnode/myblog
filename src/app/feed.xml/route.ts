import { getPostIndex } from "@/lib/posts/queries";
import { topicOf } from "@/lib/posts/topics";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
const xml = (s: string) => s.replace(/[&<>"']/g, (c) => ENTITIES[c]);

export async function GET() {
  const items = (await getPostIndex()).slice(0, 30).map((p) => {
    const url = `${SITE_URL}/post/${p.id}`;
    return `<item><title>${xml(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(p.createdAt).toUTCString()}</pubDate><category>${xml(topicOf(p).name)}</category><description>${xml(p.excerpt)}</description></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${SITE_NAME}</title><link>${SITE_URL}</link><description>${xml(SITE_DESCRIPTION)}</description><language>en</language><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } }
  );
}

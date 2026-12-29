export type Post = {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  content: object; // Tiptap JSON document
  coverImageUrl: string | null;
  tags: string[];
  published: boolean;
  likeCount: number;
  commentCount: number;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type CommentDoc = {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
};

/** What lists and tiles need. Never carries the full text, so the list of all posts stays small. */
export type PostSummary = Pick<
  Post,
  "id" | "title" | "tags" | "coverImageUrl" | "authorName" | "createdAt" | "likeCount" | "commentCount"
> & { minutes: number; excerpt: string };

type TipTapNode = {
  type?: string;
  content?: TipTapNode[];
  text?: string;
};

/** Plain text of a Tiptap JSON node. */
export function plainText(node: unknown): string {
  const parts: string[] = [];
  function walk(n: TipTapNode | null | undefined) {
    if (!n || typeof n !== "object") return;
    if (typeof n.text === "string") parts.push(n.text);
    if (Array.isArray(n.content)) n.content.forEach(walk);
    if (n.type !== "text") parts.push(" "); // keep the words of neighbouring blocks apart
  }
  walk(node as TipTapNode);
  return parts.join("").replace(/\s+/g, " ").trim();
}

/** The opening paragraph, without the heading above it. */
export function firstParagraph(content: unknown): string {
  const nodes = (content as TipTapNode | null)?.content;
  if (!Array.isArray(nodes)) return "";
  for (const n of nodes) {
    const text = n?.type === "paragraph" ? plainText(n) : "";
    if (text) return text;
  }
  return "";
}

export function readMinutes(content: unknown): number {
  const count = plainText(content).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(count / 220));
}

export const PAGE_SIZE = 12;

/** One page of a list. `page` comes straight from the address bar, so anything odd means page 1. */
export function pageOf<T>(items: T[], page: string | undefined) {
  const n = Number(page);
  const current = Number.isSafeInteger(n) && n > 0 ? n : 1;
  const end = current * PAGE_SIZE;
  return { page: current, items: items.slice(end - PAGE_SIZE, end), hasOlder: items.length > end };
}

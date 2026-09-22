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

type TipTapNode = {
  type?: string;
  content?: TipTapNode[];
  text?: string;
};

function asNodes(content: unknown): TipTapNode[] {
  if (!content || typeof content !== "object") return [];
  const nodes = (content as TipTapNode).content;
  return Array.isArray(nodes) ? nodes : [];
}

/** Pull the first paragraph (and its heading, if it sits right above) into the hero. */
export function splitLeadParagraph(content: unknown): { lead: object | null; rest: object } {
  const nodes = asNodes(content);
  const i = nodes.findIndex((n) => n.type === "paragraph" && excerptFromContent(n, 10_000).length > 0);
  if (i === -1) return { lead: null, rest: { type: "doc", content: nodes } };
  const takeHeading = i > 0 && nodes[i - 1].type === "heading";
  const from = takeHeading ? i - 1 : i;
  return {
    lead: { type: "doc", content: nodes.slice(from, i + 1) },
    rest: { type: "doc", content: [...nodes.slice(0, from), ...nodes.slice(i + 1)] },
  };
}

export function isEmptyDoc(content: unknown): boolean {
  return excerptFromContent(content, 10_000).length === 0;
}

/** Plain-text excerpt from a Tiptap JSON doc, for feed cards. */
export function excerptFromContent(content: unknown, maxLen = 200): string {
  const parts: string[] = [];
  function walk(node: unknown) {
    if (!node || typeof node !== "object") return;
    const n = node as { text?: string; content?: unknown[] };
    if (typeof n.text === "string") parts.push(n.text);
    if (Array.isArray(n.content)) n.content.forEach(walk);
  }
  walk(content);
  const text = parts.join(" ").replace(/\s+/g, " ").trim();
  return text.length > maxLen ? text.slice(0, maxLen).trimEnd() + "…" : text;
}

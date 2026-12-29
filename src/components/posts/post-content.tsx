import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";

/**
 * Server-side render of Tiptap JSON through the schema serializer — never raw
 * user HTML. Unknown node types are rejected by the schema.
 */
export function PostContent({ content }: { content: object }) {
  let html = "";
  let part = 0;
  try {
    html = generateHTML(content as Parameters<typeof generateHTML>[0], [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
    ])
      .replaceAll("<pre>", '<pre tabindex="0">') // wide code scrolls, so the keyboard must reach it
      .replace(/<h([1-3])>/g, (_, level) => `<h${level} id="part-${++part}">`); // the map links here, see postSections()
  } catch {
    html = "<p>(This post could not be rendered.)</p>";
  }
  return (
    <div
      className="article-content"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

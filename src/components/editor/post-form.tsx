"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEditor } from "@tiptap/react";
import {
  RichTextEditor,
  editorExtensions,
} from "@/components/editor/rich-text-editor";
import { CoverImageUpload } from "@/components/editor/cover-image-upload";
import { createPost, updatePost } from "@/lib/posts/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { topicOf, topicStyle } from "@/lib/posts/topics";
import type { Post } from "@/lib/posts/types";

export function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [tags, setTags] = useState(post?.tags.join(", ") ?? "");
  const [coverPublicId, setCoverPublicId] = useState<string | null>(null);
  const [coverRemoved, setCoverRemoved] = useState(false);
  const [busy, setBusy] = useState(false);

  const tagList = tags.split(",").map((t) => t.trim()).filter(Boolean);
  const topic = topicOf({ title, tags: tagList });

  const editor = useEditor({
    extensions: editorExtensions,
    content: post?.content ?? "",
    immediatelyRender: false,
    editorProps: { attributes: { "aria-label": "Text of the post" } },
  });

  async function submit() {
    if (!title.trim()) {
      toast.error("Give the post a title first");
      return;
    }
    const content = editor?.getJSON();
    if (!content || !editor?.getText().trim()) {
      toast.error("Write some text first");
      return;
    }
    setBusy(true);
    try {
      const result = post
        ? await updatePost(post.id, {
            title,
            content,
            coverPublicId,
            removeCover: coverRemoved && !coverPublicId,
            tags: tagList,
          })
        : await createPost({ title, content, coverPublicId, tags: tagList });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.push(`/post/${result.postId}`);
      router.refresh();
    } catch {
      toast.error("The post was not saved. Your text is still here, so try again in a minute.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8" style={topicStyle(topic)}>
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-h-20 font-heading text-3xl font-bold tracking-[-0.015em] md:text-4xl"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="battery, smartphones, tips"
          aria-describedby="topic-note"
        />
        <p id="topic-note" className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-1">
          <span className="bg-topic px-3 py-1.5 font-heading font-semibold">{topic.name}</span>
          This post goes under this topic. To move it, add the name of another topic as a tag.
        </p>
      </div>
      <CoverImageUpload
        initialUrl={post?.coverImageUrl}
        onChange={(publicId) => {
          setCoverPublicId(publicId);
          if (!publicId) setCoverRemoved(true);
        }}
      />
      <RichTextEditor editor={editor} />
      <div className="flex flex-wrap gap-3">
        <Button variant="solid" size="lg" onClick={submit} disabled={busy}>
          {busy ? "Saving…" : post ? "Save changes" : "Publish"}
        </Button>
        <Button size="lg" onClick={() => router.back()} disabled={busy}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

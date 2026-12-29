"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addComment, deleteComment } from "@/lib/engagement/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { CommentDoc } from "@/lib/posts/types";
import { formatDate } from "@/lib/utils";

export function CommentsSection({
  postId,
  comments,
  currentUid,
  isPostOwner,
  isAdminUser,
}: {
  postId: string;
  comments: CommentDoc[];
  currentUid: string | null;
  isPostOwner: boolean;
  isAdminUser: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const result = await addComment(postId, text);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setText("");
      router.refresh();
    } catch {
      toast.error("Your comment was not posted. Try again in a minute.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(commentId: string) {
    const result = await deleteComment(commentId).catch(() => null);
    if (!result?.ok) {
      toast.error(result?.error ?? "The comment was not deleted. Try again in a minute.");
      return;
    }
    router.refresh();
  }

  return (
    <section id="comments" aria-labelledby="comments-title" className="mt-14 scroll-mt-6">
      <h2 id="comments-title" className="text-3xl">Comments</h2>
      {currentUid ? (
        <div className="mt-5 space-y-3">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Your comment"
            placeholder="What do you think?"
            maxLength={2000}
            rows={3}
          />
          <Button variant="solid" size="lg" onClick={submit} disabled={busy || !text.trim()}>
            {busy ? "Posting…" : "Post comment"}
          </Button>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <p>You need an account to comment.</p>
          <Link href="/login" className={buttonVariants()}>Sign in</Link>
        </div>
      )}
      <ul className="mt-8 divide-y-3 divide-black">
        {comments.map((c) => {
          const canDelete = currentUid === c.authorId || isPostOwner || isAdminUser;
          return (
            <li key={c.id} className="py-6">
              <p>
                <strong>{c.authorName || "Anonymous"}</strong>, {formatDate(c.createdAt)}
              </p>
              <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{c.content}</p>
              {canDelete && (
                <Button size="xs" className="mt-4" onClick={() => remove(c.id)}>
                  Delete comment
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {comments.length === 0 && <p>No comments yet.</p>}
    </section>
  );
}

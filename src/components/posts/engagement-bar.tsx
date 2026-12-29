"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleLike } from "@/lib/engagement/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "sonner";

export function EngagementBar({
  postId,
  likeCount,
  liked,
  signedIn,
}: {
  postId: string;
  likeCount: number;
  liked: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function like() {
    if (!signedIn) {
      router.push("/login");
      return;
    }
    setBusy(true);
    try {
      await toggleLike(postId);
      router.refresh();
    } catch {
      toast.error("Your like was not saved. Try again in a minute.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-10 flex flex-wrap items-center gap-3">
      <Button size="lg" variant={liked ? "default" : "solid"} aria-pressed={liked} onClick={like} disabled={busy}>
        {liked ? "You like this post" : "Like this post"}
      </Button>
      <a href="#comments" className={buttonVariants({ size: "lg" })}>Write a comment</a>
      {likeCount > 0 && <p>{likeCount} {likeCount === 1 ? "like" : "likes"}</p>}
    </div>
  );
}

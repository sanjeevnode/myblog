import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { getPost } from "@/lib/posts/queries";
import { PostForm } from "@/components/editor/post-form";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
}: {
  params: { postId: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const post = await getPost(params.postId);
  if (!post) notFound();
  if (post.authorId !== user.uid && !(await isAdmin(user))) redirect(`/post/${post.id}`);

  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className="mx-auto w-full max-w-[1000px] px-3 pb-14 pt-8 sm:px-6">
        <h1 className="mb-6 text-5xl">Edit post</h1>
        <PostForm post={post} />
      </main>
    </>
  );
}

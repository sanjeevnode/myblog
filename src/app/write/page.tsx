import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { PostForm } from "@/components/editor/post-form";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { title: "Write a post" };

export default async function WritePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.isActive) redirect(`/deactivated?uid=${user.uid}`);

  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className="mx-auto w-full max-w-[1000px] px-3 pb-14 pt-8 sm:px-6">
        <h1 className="mb-6 text-5xl">Write a post</h1>
        <PostForm />
      </main>
    </>
  );
}

import Link from "next/link";
import type { SessionUser } from "@/lib/auth/session";
import { buttonVariants } from "@/components/ui/button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { NotificationsBell } from "@/components/notifications/notifications-bell";
import { TopicBar } from "@/components/layout/topic-bar";
import { TopicsMenu } from "@/components/layout/topics-menu";
import { SITE_NAME } from "@/lib/site";
import { cn, shell } from "@/lib/utils";

const textLink = "inline-flex min-h-11 items-center decoration-[3px] underline-offset-[5px] hover:underline";

/** `user` is undefined while the page is still loading and nobody knows yet who is signed in. */
export function SiteHeader({ user, topic }: { user: SessionUser | null | undefined; topic?: string }) {
  const admin = user?.role === "admin";
  return (
    <header>
      <div className={cn(shell, "flex items-center justify-between gap-6 py-2.5 md:py-3.5")}>
        <Link href="/" className="font-heading text-[1.75rem] font-extrabold leading-none tracking-[-0.02em] md:text-3xl">
          {SITE_NAME}
        </Link>

        <div className="flex items-center gap-3 md:gap-6">
          <Link href="/explore" className={cn(textLink, "hidden md:inline-flex")}>
            Search
          </Link>
          {user && (
            <>
              <Link href="/write" className={cn(textLink, "hidden md:inline-flex")}>Write</Link>
              {admin && <Link href="/admin" className={cn(textLink, "hidden md:inline-flex")}>Admin</Link>}
              <NotificationsBell uid={user.uid} />
              <span className="hidden md:inline-flex">
                <SignOutButton />
              </span>
            </>
          )}
          {user === null && (
            <Link href="/login" className={cn(buttonVariants({ variant: "solid" }), "hidden md:inline-flex")}>
              Sign in
            </Link>
          )}
          <div className="md:hidden">
            <TopicsMenu signedIn={!!user} isAdmin={admin} />
          </div>
        </div>
      </div>
      <TopicBar current={topic} className="hidden md:grid md:grid-cols-3 xl:grid-cols-6" linkClassName="xl:px-5 xl:first:pl-6" />
    </header>
  );
}

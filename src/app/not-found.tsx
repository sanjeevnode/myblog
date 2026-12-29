import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/session";
import { SiteHeader } from "@/components/layout/site-header";
import { TopicBar } from "@/components/layout/topic-bar";
import { cn, shell } from "@/lib/utils";

export const metadata: Metadata = { title: "Page not found" };

export default async function NotFound() {
  return (
    <>
      <SiteHeader user={await getCurrentUser()} />
      <main id="main" className={cn(shell, "pb-14 pt-10 md:pt-20")}>
        <h1 className="max-w-[14ch] text-[clamp(3rem,8vw,7rem)]">This page is not here</h1>
        <p className="mt-6 max-w-[44ch] text-2xl leading-snug">
          The post may have been removed, or the address has a typing mistake. Pick a topic to keep reading.
        </p>
        <TopicBar label="Pick a topic" className="mt-10 gap-3 sm:grid-cols-2 lg:grid-cols-3" linkClassName="min-h-24 text-2xl" />
      </main>
    </>
  );
}

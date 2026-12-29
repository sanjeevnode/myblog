import type { Metadata } from "next";
import { RequestRestorationButton } from "@/components/auth/request-restoration-button";
import { SiteHeader } from "@/components/layout/site-header";
import { cn, shell } from "@/lib/utils";

export const metadata: Metadata = { title: "Account switched off" };

export default function DeactivatedPage({
  searchParams,
}: {
  searchParams: { uid?: string };
}) {
  return (
    <>
      <SiteHeader user={null} />
      <main id="main" className={cn(shell, "pb-14 pt-10 md:pt-20")}>
        <h1 className="max-w-[14ch] text-[clamp(3rem,7vw,6rem)]">Your account is switched off</h1>
        <p className="mb-8 mt-6 max-w-[44ch] text-2xl leading-snug">
          An admin switched it off. You can still read everything. To write, like or comment again, ask for it back
          and an admin will look at your request.
        </p>
        <RequestRestorationButton uid={searchParams.uid ?? ""} />
      </main>
    </>
  );
}

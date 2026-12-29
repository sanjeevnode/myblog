"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { SITE_NAME } from "@/lib/site";
import { cn, shell } from "@/lib/utils";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => console.error(error), [error]);

  return (
    <main id="main" className={cn(shell, "flex flex-1 flex-col items-start pb-14 pt-5")}>
      {/* A full page load on purpose: it also clears whatever broke. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="font-heading text-3xl font-extrabold tracking-[-0.02em]">{SITE_NAME}</a>
      <h1 className="mt-14 max-w-[16ch] text-[clamp(3rem,7vw,6rem)]">This page could not load</h1>
      <p className="mb-8 mt-6 max-w-[44ch] text-2xl leading-snug">
        The blog could not reach its posts just now. Wait a minute, then try again.
      </p>
      {/* reset() would only draw the same failed answer again, it does not ask the server. */}
      <Button variant="solid" size="lg" onClick={() => window.location.reload()}>Try again</Button>
    </main>
  );
}

import Link from "next/link";
import { SITE_DESCRIPTION } from "@/lib/site";
import { cn, shell } from "@/lib/utils";

const link = "inline-flex min-h-11 items-center underline decoration-2 underline-offset-4 hover:decoration-4 focus-visible:outline-white";

export function SiteFooter() {
  return (
    <footer className="bg-black text-white">
      <div className={cn(shell, "flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-5")}>
        <p>{SITE_DESCRIPTION}</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <Link href="/explore" className={link}>Search</Link>
          <a href="/feed.xml" className={link}>RSS</a>
          <a href="https://github.com/sanjeevnode" target="_blank" rel="noopener noreferrer" className={link}>
            GitHub
          </a>
          <a href="https://sanjeevnode.in" target="_blank" rel="noopener noreferrer" className={link}>
            Made by Sanjeev Singh
          </a>
        </nav>
      </div>
    </footer>
  );
}

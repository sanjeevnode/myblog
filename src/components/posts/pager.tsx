import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** `href` gets the page number, or undefined for the first page. */
export function Pager({
  page,
  hasOlder,
  href,
}: {
  page: number;
  hasOlder: boolean;
  href: (page: number | undefined) => string;
}) {
  if (page === 1 && !hasOlder) return null;
  const look = cn(buttonVariants({ size: "xl" }), "flex-1 font-heading");
  return (
    <nav aria-label="More posts" className="mt-3 flex flex-wrap gap-3">
      {page > 1 && (
        <Link href={href(page === 2 ? undefined : page - 1)} className={look}>
          Show newer posts
        </Link>
      )}
      {hasOlder && (
        <Link href={href(page + 1)} className={look}>
          Show older posts
        </Link>
      )}
    </nav>
  );
}

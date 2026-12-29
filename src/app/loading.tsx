import { StageSkeleton } from "@/components/posts/post-stage";
import { SiteHeader } from "@/components/layout/site-header";

export default function FeedLoading() {
  return (
    <>
      <SiteHeader user={undefined} />
      <main id="main" role="status">
        <span className="sr-only">Loading</span>
        <StageSkeleton />
      </main>
    </>
  );
}

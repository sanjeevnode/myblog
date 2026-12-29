import Image from "next/image";
import { cn } from "@/lib/utils";

/** A cover printed in the colour of the topic it sits in. */
export function Cover({
  src,
  sizes,
  priority,
  className,
}: {
  src: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    // White under the ink gives exactly the topic colour while the picture loads.
    <div className={cn("relative isolate overflow-hidden bg-white", className)}>
      <Image src={src} alt="" fill sizes={sizes} priority={priority} className="cover-image object-cover" />
      <div className="cover-ink absolute inset-0" />
    </div>
  );
}

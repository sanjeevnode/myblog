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
    <div className={cn("relative isolate overflow-hidden bg-topic", className)}>
      {/* bg-white: white under the ink is exactly the topic colour while the picture loads. */}
      <Image src={src} alt="" fill sizes={sizes} priority={priority} className="cover-image bg-white object-cover" />
      <div className="cover-ink absolute inset-0" />
    </div>
  );
}

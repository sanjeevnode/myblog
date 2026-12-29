import Image from "next/image";
import { cn } from "@/lib/utils";

/** A cover printed in the colour of the topic it sits in, with its own colours below the print. */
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
  // The same address twice, so the browser loads it once.
  const picture = <Image src={src} alt="" fill sizes={sizes} priority={priority} className="object-cover" />;
  return (
    <div className={cn("relative isolate overflow-hidden bg-topic", className)}>
      {picture}
      <div className="cover-print absolute inset-0 isolate">{picture}</div>
    </div>
  );
}

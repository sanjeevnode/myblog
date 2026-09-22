"use client";

import Masonry from "react-masonry-css";

// react-masonry-css: key is max window width. default is used above the largest key.
// Window-width keys. Below 1400 the page is max-w-5xl, so 2 columns matches the earlier UI.
const breakpointCols = {
  default: 4,
  1399: 2,
  639: 1,
};

/** Unsplash-style masonry: cards keep natural height, columns pack tightly. */
export function PostsMasonry({ children }: { children: React.ReactNode }) {
  return (
    <Masonry
      breakpointCols={breakpointCols}
      className="flex gap-6"
      columnClassName="min-w-0 flex-1 space-y-6"
    >
      {children}
    </Masonry>
  );
}

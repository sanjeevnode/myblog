"use client";

import dynamic from "next/dynamic";

/** The bell brings the whole Firestore client with it, so only signed-in people download it. */
export const LazyBell = dynamic(
  () => import("@/components/notifications/notifications-bell").then((m) => m.NotificationsBell),
  { ssr: false, loading: () => <span className="size-11 border-3 border-black" /> }
);

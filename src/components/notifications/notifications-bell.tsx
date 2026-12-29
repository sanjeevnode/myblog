"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { clientAuth, clientDb } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

type Notification = {
  id: string;
  type: "like" | "comment" | "restoration_request" | "automation";
  actorName?: string;
  message?: string;
  postId?: string;
  read: boolean;
  createdAt?: { toDate(): Date };
};

function describe(n: Notification) {
  const who = n.actorName || "Someone";
  switch (n.type) {
    case "like":
      return `${who} liked your post`;
    case "comment":
      return `${who} commented on your post`;
    case "restoration_request":
      return `${who} requested account restoration`;
    case "automation":
      return n.message ?? "Automation update";
    default:
      return "Notification";
  }
}

export function NotificationsBell({ uid }: { uid: string }) {
  const [items, setItems] = useState<Notification[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Real-time listener; requires the client Firebase session established at login.
    let unsubSnap: (() => void) | undefined;
    const unsubAuth = clientAuth.onAuthStateChanged((fbUser) => {
      if (!fbUser || fbUser.uid !== uid) return;
      const q = query(
        collection(clientDb, "notifications"),
        where("recipientId", "==", uid),
        orderBy("createdAt", "desc"),
        limit(20)
      );
      unsubSnap = onSnapshot(
        q,
        (snap) => {
          setError(null);
          setItems(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Notification, "id">) }))
          );
        },
        (err) => {
          setError(err.code === "failed-precondition" ? "index-building" : err.code);
        }
      );
    });
    return () => {
      unsubAuth();
      unsubSnap?.();
    };
  }, [uid]);

  // Close when clicking anywhere outside
  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const unread = items.filter((n) => !n.read).length;

  async function markAllRead() {
    await Promise.all(
      items
        .filter((n) => !n.read)
        .map((n) => updateDoc(doc(clientDb, "notifications", n.id), { read: true }).catch(() => {}))
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <Button
        size="icon"
        className="relative"
        aria-label={unread > 0 ? `Notifications, ${unread} new` : "Notifications"}
        aria-expanded={open}
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next && unread > 0) setTimeout(markAllRead, 1500);
        }}
      >
        <Bell aria-hidden />
        {unread > 0 && (
          <span aria-hidden className="absolute -right-2 -top-2 min-w-6 bg-black px-1 text-sm leading-6 text-white">
            {unread}
          </span>
        )}
      </Button>
      {open && (
        <div className="fixed inset-x-3 top-16 z-50 border-3 border-black bg-white text-base sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
          <div className="border-b-3 border-black px-4 py-3 font-heading text-xl font-bold">
            Notifications
          </div>
          <div className="max-h-96 overflow-y-auto">
            {error === "index-building" && (
              <p className="p-4">
                Notifications are being set up. Check again in a few minutes.
              </p>
            )}
            {error && error !== "index-building" && (
              <p className="p-4">
                Notifications did not load ({error}).
              </p>
            )}
            {!error && items.length === 0 && (
              <p className="p-4">Nothing yet. Likes and comments on your posts show up here.</p>
            )}
            {items.map((n) => {
              const row = (
                <div className="flex items-start gap-3 border-b border-[#cccccc] px-4 py-3 hover:bg-muted">
                  <span
                    className={
                      "mt-1.5 size-3 shrink-0 " + (n.read ? "bg-transparent" : "bg-primary")
                    }
                  />
                  <span>
                    {describe(n)}
                    <span className="block text-muted-foreground">
                      {n.createdAt?.toDate().toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }) ?? ""}
                    </span>
                  </span>
                </div>
              );
              return n.postId ? (
                <Link key={n.id} href={`/post/${n.postId}`} onClick={() => setOpen(false)}>
                  {row}
                </Link>
              ) : (
                <div key={n.id}>{row}</div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

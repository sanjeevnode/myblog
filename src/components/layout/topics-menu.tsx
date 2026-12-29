"use client";

import { useState } from "react";
import Link from "next/link";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { TopicBar } from "@/components/layout/topic-bar";

/** Phone menu: the topics fill the screen, everything else sits below them. */
export function TopicsMenu({ signedIn, isAdmin }: { signedIn: boolean; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const link = "flex min-h-11 items-center px-3 text-lg font-bold underline-offset-4 hover:underline";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="solid" />}>Topics</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="inset-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto border-0 p-0 sm:max-w-none"
        // Links change the page without unmounting the menu, so any click on one closes it.
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        <div className="flex items-center justify-between px-3 py-3 sm:px-6">
          <DialogTitle className="text-3xl font-extrabold">Topics</DialogTitle>
          <DialogClose render={<Button />}>
            <XIcon aria-hidden />
            Close
          </DialogClose>
        </div>
        <TopicBar className="flex-1 auto-rows-fr" linkClassName="min-h-16 text-2xl font-bold" />
        <div className="flex flex-wrap items-center gap-2 p-3 sm:px-6">
          <Link href="/explore" className={link}>Search</Link>
          {signedIn && <Link href="/write" className={link}>Write</Link>}
          {isAdmin && <Link href="/admin" className={link}>Admin</Link>}
          <span className="ml-auto">
            {signedIn ? <SignOutButton /> : <Link href="/login" className={link}>Sign in</Link>}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

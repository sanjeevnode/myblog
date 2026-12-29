"use client";

import { useState } from "react";
import { requestRestoration } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function RequestRestorationButton({ uid }: { uid: string }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!uid) {
      toast.error("Sign in again first, so we know which account it is.");
      return;
    }
    setBusy(true);
    const result = await requestRestoration(uid);
    setBusy(false);
    if (result.ok) {
      setSent(true);
      toast.success("Request sent");
    } else {
      toast.error("The request was not sent. Try again in a minute.");
    }
  }

  return (
    <Button variant="solid" size="lg" onClick={submit} disabled={busy || sent}>
      {sent ? "Request sent" : "Ask for my account back"}
    </Button>
  );
}

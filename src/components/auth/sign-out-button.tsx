"use client";

import { signOut } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <Button
      onClick={async () => {
        // Loaded on click: this button is in the header of every page, the Firebase client is large.
        await Promise.all([import("firebase/auth"), import("@/lib/firebase/client")])
          .then(([auth, { clientAuth }]) => auth.signOut(clientAuth))
          .catch(() => {});
        await signOut();
      }}
    >
      Sign out
    </Button>
  );
}

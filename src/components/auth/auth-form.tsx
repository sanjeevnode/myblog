"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  signOut as clientSignOut,
} from "firebase/auth";
import { clientAuth } from "@/lib/firebase/client";
import { signInWithIdToken } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TopicBar } from "@/components/layout/topic-bar";
import { SITE_NAME } from "@/lib/site";
import { toast } from "sonner";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  async function establishSession(idToken: string) {
    const result = await signInWithIdToken(idToken);
    if (!result.ok && result.reason === "deactivated") {
      await clientSignOut(clientAuth);
      router.push(`/deactivated?uid=${result.uid}`);
      return;
    }
    // Keep a full-screen indicator up while the app navigates and refreshes —
    // this component stays mounted until the feed's server render lands.
    setRedirecting(true);
    router.push("/");
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      let cred;
      if (mode === "signup") {
        cred = await createUserWithEmailAndPassword(clientAuth, email, password);
        if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
      } else {
        cred = await signInWithEmailAndPassword(clientAuth, email, password);
      }
      await establishSession(await cred.user.getIdToken(true));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message.replace("Firebase: ", "") : "Sign-in failed");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    try {
      const cred = await signInWithPopup(clientAuth, new GoogleAuthProvider());
      await establishSession(await cred.user.getIdToken(true));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message.replace("Firebase: ", "") : "Sign-in failed");
    } finally {
      setBusy(false);
    }
  }

  if (redirecting) {
    return (
      <main id="main" role="status" className="flex flex-1 flex-col items-center justify-center px-3 py-20 text-center">
        <p className="font-heading text-4xl font-bold">
          {mode === "login" ? "Signing you in…" : "Setting up your account…"}
        </p>
      </main>
    );
  }

  const link = "font-bold underline decoration-[3px] underline-offset-4";
  return (
    <div className="grid flex-1 md:grid-cols-2">
      <main id="main" className="flex flex-col justify-center px-3 pb-14 pt-5 sm:px-6">
        <div className="mx-auto w-full max-w-[460px]">
          <Link href="/" className="font-heading text-3xl font-extrabold tracking-[-0.02em]">
            {SITE_NAME}
          </Link>
          <h1 className="mt-10 text-6xl">{mode === "login" ? "Sign in" : "Create your account"}</h1>
          <p className="mt-4">With an account you can like posts, comment, and write your own.</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                aria-describedby={mode === "signup" ? "password-help" : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
              {mode === "signup" && <p id="password-help">At least 6 characters.</p>}
            </div>
            <Button type="submit" variant="solid" size="lg" className="w-full" disabled={busy}>
              {busy
                ? mode === "login" ? "Signing in…" : "Creating your account…"
                : mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>
          <Button size="lg" onClick={google} className="mt-3 w-full" disabled={busy}>
            Continue with Google
          </Button>
          <p className="mt-8">
            {mode === "login" ? (
              <>New here? <Link href="/signup" className={link}>Create an account</Link></>
            ) : (
              <>Already have an account? <Link href="/login" className={link}>Sign in</Link></>
            )}
          </p>
        </div>
      </main>
      <TopicBar
        className="auto-rows-fr md:min-h-[640px]"
        linkClassName="min-h-16 text-2xl font-bold md:text-[clamp(1.75rem,3.2vw,3rem)] md:tracking-[-0.02em]"
      />
    </div>
  );
}

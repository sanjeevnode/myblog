import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Centered max-w-5xl below 1400px; `.shell-wide` drops the cap at 1400px+. */
export const pageShell = "shell-wide mx-auto w-full max-w-5xl px-4 py-10 sm:px-6";
export const chromeInner = "shell-wide mx-auto w-full max-w-5xl px-4 sm:px-6";

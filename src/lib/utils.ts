import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Side space and widest width, shared by the header, the pages and the footer. */
export const shell = "mx-auto w-full max-w-[2400px] px-3 sm:px-6";

/** Dates are shown as in India, where the blog is written, so server and browser always agree. */
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

"use client";

import { useRef, useState } from "react";
import { getCoverUploadSignature } from "@/lib/posts/actions";
import { Cover } from "@/components/posts/cover";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const MAX_BYTES = 3 * 1024 * 1024;

export function CoverImageUpload({
  initialUrl,
  onChange,
}: {
  initialUrl?: string | null;
  onChange: (publicId: string | null) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialUrl ?? null);
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    if (file.size > MAX_BYTES) {
      toast.error("The cover must be 3 MB or smaller.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPEG, PNG or WebP images are allowed.");
      return;
    }
    setBusy(true);
    try {
      const signed = await getCoverUploadSignature(file.size, file.type);
      if (!signed.ok) {
        toast.error(signed.error);
        return;
      }
      const { params } = signed;
      const form = new FormData();
      form.append("file", file);
      form.append("api_key", params.apiKey);
      form.append("timestamp", String(params.timestamp));
      form.append("signature", params.signature);
      form.append("folder", params.folder);
      form.append("allowed_formats", params.allowed_formats);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${params.cloudName}/image/upload`,
        { method: "POST", body: form }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error?.message ?? "The cover was not uploaded. Try again in a minute.");
        return;
      }
      setPreviewUrl(data.secure_url);
      onChange(data.public_id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
      {previewUrl ? (
        <div>
          <Cover src={previewUrl} sizes="1000px" className="aspect-[2/1]" />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button type="button" onClick={() => fileRef.current?.click()} disabled={busy}>
              {busy ? "Uploading…" : "Replace cover"}
            </Button>
            <Button
              type="button"
              onClick={() => {
                setPreviewUrl(null);
                onChange(null);
              }}
              disabled={busy}
            >
              Remove cover
            </Button>
            <p>Covers are printed in the colour of the topic.</p>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="flex min-h-40 w-full flex-col items-center justify-center gap-1 border-3 border-dashed border-black px-4 hover:bg-muted"
        >
          <span className="font-bold">{busy ? "Uploading…" : "Add a cover picture"}</span>
          <span>Optional. JPEG, PNG or WebP, up to 3 MB.</span>
        </button>
      )}
    </div>
  );
}

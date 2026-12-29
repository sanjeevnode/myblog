const UPLOAD = "/image/upload/";

/** Adds Cloudinary steps to a cover address. The crop removes the strip with the pollinations.ai mark. */
export function cloudinary(src: string, steps: string) {
  if (!src.includes("res.cloudinary.com") || !src.includes(UPLOAD)) return src;
  return src.replace(UPLOAD, `${UPLOAD}c_crop,g_north,h_0.915,w_1.0/${steps}/`);
}

export default function imageLoader({ src, width }: { src: string; width: number }) {
  return cloudinary(src, `c_limit,w_${width}/f_auto,q_auto`);
}

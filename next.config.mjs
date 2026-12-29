/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Cloudinary resizes the covers. Few sizes on purpose: each new one uses its free quota.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [480, 960, 1440],
    imageSizes: [],
  },
};

export default nextConfig;

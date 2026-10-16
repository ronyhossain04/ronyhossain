import type { NextConfig } from "next";

const imageRemotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  { protocol: "https", hostname: "images.unsplash.com" },
  { protocol: "https", hostname: "plus.unsplash.com" },
];

if (process.env.SUPABASE_URL) {
  let storageUrl: URL;
  try {
    storageUrl = new URL(process.env.SUPABASE_URL);
  } catch (error) {
    throw new Error("SUPABASE_URL must be a valid URL for image loading.", { cause: error });
  }

  if (storageUrl.protocol !== "https:" && !(storageUrl.protocol === "http:" && storageUrl.hostname === "localhost")) {
    throw new Error("SUPABASE_URL must use HTTPS for image loading.");
  }

  imageRemotePatterns.push({
    protocol: storageUrl.protocol === "http:" ? "http" : "https",
    hostname: storageUrl.hostname,
    port: storageUrl.port,
    pathname: "/storage/v1/object/public/**",
  });
}

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  images: {
    remotePatterns: imageRemotePatterns,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;

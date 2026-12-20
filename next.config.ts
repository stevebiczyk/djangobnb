import type { NextConfig } from "next";

const api = new URL(process.env.NEXT_PUBLIC_API_HOST || "http://localhost:8000");
const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  images: {
    // Uploaded images are already served by Django. Do not proxy private IPs through Next.
    unoptimized: ["localhost", "127.0.0.1"].includes(api.hostname),
    remotePatterns: [new URL("/media/**", api)],
  },
};

export default nextConfig;

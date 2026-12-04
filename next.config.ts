import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: false,
  },
  async redirects() {
    return [
      {
        source: "/residential",
        destination: "/residential-electrician-naples-fl",
        permanent: true,
      },
      {
        source: "/commercial",
        destination: "/commercial-electrician-florida-bray-electric-llc",
        permanent: true,
      },
      {
        source: "/home-financial-services-v1",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

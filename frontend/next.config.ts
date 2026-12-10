import type { NextConfig } from "next";

// Where server.py (FastAPI / uvicorn) is running.
// Override with the BACKEND_URL env var. Defaults: AWS backend in production,
// your local server during `npm run dev`.
const BACKEND_URL =
  process.env.BACKEND_URL ??
  (process.env.NODE_ENV === "production"
    ? "https://yashvoiceai.duckdns.org"
    : "http://127.0.0.1:8000");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Proxy /api/* -> server.py so the browser never makes a cross-origin call.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/:path*` }];
  },
};

export default nextConfig;

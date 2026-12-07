import { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

export const BASE_PATH = "/chess-practice";

const nextConfig = (phase: string): NextConfig => ({
  output: phase === PHASE_PRODUCTION_BUILD ? "export" : undefined,
  basePath: BASE_PATH,
  env: {
    NEXT_PUBLIC_BASE_PATH: BASE_PATH,
    NEXT_PUBLIC_VERSION: process.env.GITHUB_SHA?.slice(0, 7) ?? "dev",
  },
  trailingSlash: false,
  reactStrictMode: true,
  reactCompiler: true,
  // maia3-js imports the WebGPU (jsep) build; we only ship the plain wasm backend.
  turbopack: {
    resolveAlias: { "onnxruntime-web": "onnxruntime-web/wasm" },
  },
  images: {
    unoptimized: true,
  },
});

export default nextConfig;

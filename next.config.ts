import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "export", // static site for GitHub Pages
    images: { unoptimized: true }, // required for static export
    basePath: "",
    // Pin the project root, so a checkout nested in another (a git worktree) builds the same.
    outputFileTracingRoot: process.cwd(),
    turbopack: { root: process.cwd() },
};

export default nextConfig;

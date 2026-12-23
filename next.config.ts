import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gera um servidor mínimo em .next/standalone para a imagem Docker.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // Pacotes nativos/Node que não devem ser empacotados pelo bundler.
  serverExternalPackages: ["postgres", "bcryptjs"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

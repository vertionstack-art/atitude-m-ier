import type { NextConfig } from "next";

// Domínios de onde as capas oficiais dos eventos podem ser carregadas (separados por vírgula).
const dominios = (process.env.CAPAS_DOMINIOS || "i.ibb.co").split(",").map((d) => d.trim()).filter(Boolean);

const config: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    remotePatterns: dominios.map((hostname) => ({ protocol: "https", hostname })),
  },
  distDir: process.env.PASTA_BUILD || ".next",
  poweredByHeader: false,
};
export default config;

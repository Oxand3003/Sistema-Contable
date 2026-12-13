import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Paquetes con binarios/WASM que no deben empaquetarse en el bundle del servidor.
  serverExternalPackages: ["@electric-sql/pglite", "pg", "exceljs"],
  poweredByHeader: false,
};

export default nextConfig;

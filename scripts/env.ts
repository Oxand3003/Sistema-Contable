// Carga .env / .env.local para los scripts de línea de comandos (Next.js lo hace solo en la app).
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

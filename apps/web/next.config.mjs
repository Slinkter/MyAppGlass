import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';
import withBundleAnalyzer from '@next/bundle-analyzer';

// Los .env del monorepo viven en la raíz (MyAppGlass/.env), pero Next solo carga los de apps/web.
// Se leen aquí con el mismo orden de prioridad que usa Next (el primero que define una variable gana)
// y sin pisar lo ya definido (entorno del sistema o apps/web/.env*). No se usa loadEnvConfig de
// @next/env porque guarda en caché la carga que Next ya hizo en apps/web e ignora la raíz.
const rootDir = path.resolve(import.meta.dirname, '..', '..');
const mode = process.env.NODE_ENV === 'production' ? 'production' : 'development';
for (const file of [`.env.${mode}.local`, '.env.local', `.env.${mode}`, '.env']) {
  const fullPath = path.join(rootDir, file);
  if (!existsSync(fullPath)) continue;
  for (const [key, value] of Object.entries(parseEnv(readFileSync(fullPath, 'utf8')))) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

// Las NEXT_PUBLIC_* cargadas en el config no las inlinea Next por sí solo: se pasan con la opción
// `env`, que siempre se inlinea en el bundle. Son públicas por diseño; nunca pasar aquí secretos.
const publicEnv = Object.fromEntries(
  Object.entries(process.env).filter(([key, value]) => key.startsWith('NEXT_PUBLIC_') && value !== undefined),
);

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // Outputs a Single-Page Application (SPA).
  env: publicEnv,
  images: {
    loader: 'custom',
    loaderFile: './src/shared/utils/imageLoader.ts',
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [480, 960, 1600],
    imageSizes: [48, 96, 260, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        pathname: '/v0/b/gya-app-4c8a9.firebasestorage.app/o/**',
      },
    ],
  },
  transpilePackages: ['@gya/shared'],
  experimental: {
    agentUpgrade: 'security',
    optimizePackageImports: [
      '@chakra-ui/react',
      'lucide-react',
      'motion',
      'next-themes',
      'zod',
    ],
  },
};

export default bundleAnalyzer(nextConfig);

import { createMDX } from 'fumadocs-mdx/next';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { basePath } from './lib/base-path.mjs';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  basePath,
  allowedDevOrigins: Object.values(networkInterfaces())
    .flat()
    .filter(({ family, internal }) => family === 'IPv4' && !internal)
    .map(({ address }) => address),
  turbopack: {
    root: fileURLToPath(new URL('.', import.meta.url)),
  },
  reactStrictMode: true,
  output: 'export',
  trailingSlash: true,
};

export default withMDX(config);

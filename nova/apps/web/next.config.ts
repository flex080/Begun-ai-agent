import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@nova/ui', '@nova/shared', '@nova/agent'],
  outputFileTracingIncludes: {
    '/*': ['./src/**/*'],
  },
};

export default nextConfig;

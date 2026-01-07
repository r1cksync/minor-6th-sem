/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['folkfusion-ai-media.s3.us-east-1.amazonaws.com'],
  },
  // CORS is handled on the backend, no rewrites needed
};

module.exports = nextConfig;

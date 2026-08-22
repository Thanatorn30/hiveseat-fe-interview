/** @type {import('next').NextConfig} */
const nextConfig = {
  // เปิดใช้ SWC transform ของ styled-components เพื่อให้ classnames เสถียรระหว่าง SSR/CSR
  compiler: {
    styledComponents: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-2416b977f0094f82a52fa830dc0f363b.r2.dev',
      },
    ],
  },
};

export default nextConfig;


/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["exceljs"],
  experimental: {
    agentUpgrade: false,
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  async redirects() {
    return [{ source: "/super-admin", destination: "/admin", permanent: true }]
  },
}

export default nextConfig

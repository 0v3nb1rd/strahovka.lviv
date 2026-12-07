/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Do not let `next dev` generate AGENTS.md in the project root.
  agentRules: false,
  // app/global-not-found.tsx: Ukrainian 404 for URLs outside any route (two root layouts, no shared one).
  experimental: { globalNotFound: true },
  // sanitize-html (CJS) requires ESM-only htmlparser2 & co. Pages API routes load node_modules
  // at runtime with require(), which fails with ERR_REQUIRE_ESM on Node < 22.12 (Vercel
  // functions). transpilePackages bundles them into the route. (Next 14 also needed
  // experimental.esmExternals: 'loose'; Turbopack does not support it.)
  transpilePackages: [
    'sanitize-html',
    'htmlparser2',
    'domhandler',
    'domutils',
    'dom-serializer',
    'domelementtype',
    'entities',
    // yup-phone-lite adds `.phone()` to yup via addMethod: both must be the same module instance.
    // As externals, Turbopack loads them as separate CJS/ESM copies and `.phone` is missing (500 in /api/mailer).
    'yup',
    'yup-phone-lite',
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'facebook.com',
      },
    ],
  },
  trailingSlash: true,
  // i18n: {
  //   localeDetection: false,
  //   locales: ['uk', 'en'],
  //   defaultLocale: 'uk',
  // },
  async headers() {
    return [
      // /_next/static and /_next/image get Cache-Control from Next.js itself; overriding it breaks dev.
      {
        source: '/favicons/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/icons/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
      },
      {
        source: '/photos/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
      },
    ]
  },
  // The list lives in src/config/redirects.js (the CMS will import it into the database).
  async redirects() {
    return require('./src/config/redirects.js')
  },
}

module.exports = nextConfig

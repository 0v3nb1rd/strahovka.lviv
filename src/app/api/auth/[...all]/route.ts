import { toNextJsHandler } from 'better-auth/next-js'

import { auth } from '@/lib/auth'

// Better Auth endpoints (/api/auth/*). A Route Handler, not Pages API: better-auth is ESM-only and
// Pages API on Vercel loads packages with require().
export const { GET, POST } = toNextJsHandler(auth)

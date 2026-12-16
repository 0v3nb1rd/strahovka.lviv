import { ovbiProxy } from '@ovbi/cms/proxy'
import { NextResponse } from 'next/server'

import cmsConfig from '@/cms.config'

// First line of defence only (a session cookie is present): admin pages and Route Handlers check the
// session and permissions again.
export function proxy(request: Request) {
  return ovbiProxy(request, cmsConfig) ?? NextResponse.next()
}

export const config = { matcher: ['/adm', '/adm/:path*'] }

import { NextResponse, type NextRequest } from 'next/server'

import { auth } from '@/lib/auth'
import { adminPathPermission, can, canEnterAdmin } from '@/lib/auth/permissions'

// Next 16 proxy (formerly middleware), Node.js runtime: it can read the Better Auth session
// (cookie cache, else DB). First line of defence only: admin pages and Route Handlers check again.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const session = await auth.api.getSession({ headers: request.headers })

  if (!session) {
    const login = new URL('/login/', request.url)
    login.searchParams.set('next', pathname + search)
    return NextResponse.redirect(login)
  }

  const { role } = session.user
  if (!canEnterAdmin(role)) return NextResponse.redirect(new URL('/', request.url))
  if (!can(role, adminPathPermission(pathname))) return NextResponse.redirect(new URL('/adm/', request.url))

  return NextResponse.next()
}

export const config = { matcher: ['/adm/:path*'] }

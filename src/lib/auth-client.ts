'use client'

import { createAuthClient } from 'better-auth/react'
import { adminClient } from 'better-auth/client/plugins'

import { ac, roles } from '@/lib/auth/permissions'

// Same-origin client: no baseURL, so it works on localhost, Preview and production alike.
export const authClient = createAuthClient({
  plugins: [adminClient({ ac, roles })],
})

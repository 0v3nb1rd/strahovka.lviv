import { vercelBlobStorage } from '@ovbi/cms/media/vercel-blob'
import { createOvbiServer } from '@ovbi/cms/server'
import { revalidatePath } from 'next/cache'

import config from '@/cms.config'
import { db } from '@/lib/db'
import { isMailConfigured, sendUserEmail } from '@/lib/mailer/mailer'
import { baseUrl } from '@/utils'

// Server-only OvBi CMS instance: sign-in, the admin (/adm), articles and media.

// Google requires the exact redirect URI and Preview URLs change, so Preview signs in with a password only.
const isPreview = process.env.VERCEL_ENV === 'preview'
const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

export const cms = createOvbiServer({
  ...config,
  db,
  baseURL: baseUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  ...(!isPreview && googleClientId && googleClientSecret
    ? { google: { clientId: googleClientId, clientSecret: googleClientSecret } }
    : {}),
  // Without EMAIL/EMAIL_PASSWORD the CMS prints reset links to the dev server console and hides
  // "forgot password" in production.
  ...(isMailConfigured ? { mail: (mail) => sendUserEmail(mail.to, mail.subject, mail.html) } : {}),
  // Uploads go to the project's Vercel Blob store; covers imported from public/ keep working without it.
  ...(process.env.BLOB_READ_WRITE_TOKEN ? { media: vercelBlobStorage() } : {}),
  // The home page and the blog are static: rebuild them after an article changes. The CMS reads are
  // refreshed by the CMS itself (cache tags).
  onContentChange: () => {
    revalidatePath('/')
    revalidatePath('/blog', 'layout')
  },
})

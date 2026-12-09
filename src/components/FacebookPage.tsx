'use client'

import { FacebookErrorBoundary, FacebookProvider, Page } from 'react-facebook'
import { facebookPageUrl } from '@/config/site'
import { FACEBOOK_PAGE_HEIGHT, FACEBOOK_PAGE_WIDTH } from './facebookPageSize'

const FacebookPage = () => {
  return (
    <FacebookProvider appId="1102140260117639">
      <FacebookErrorBoundary
        fallback={
          <div className="flex h-40 w-full max-w-[320px] items-center justify-center rounded-2xl bg-white/60 text-sm text-gray-600">
            Facebook не вдалося завантажити
          </div>
        }
      >
        <Page
          href={facebookPageUrl}
          tabs="timeline"
          width={FACEBOOK_PAGE_WIDTH}
          height={FACEBOOK_PAGE_HEIGHT}
          // Fit the sidebar column (304 px on 2xl): the plugin renders at its container width.
          adaptContainerWidth
        />
      </FacebookErrorBoundary>
    </FacebookProvider>
  )
}

export default FacebookPage

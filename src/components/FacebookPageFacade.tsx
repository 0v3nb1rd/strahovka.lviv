'use client'

import dynamic from 'next/dynamic'

import { facebookPageUrl } from '@/config/site'
import LazyMount from '@/components/LazyMount'
import { FACEBOOK_PAGE_HEIGHT } from '@/components/facebookPageSize'

const FacebookPage = dynamic(() => import('@/components/FacebookPage'), {
  ssr: false,
  loading: () => <FacebookPlaceholder />,
})

/** Same size as the plugin, so swapping it in does not shift the layout; also the fallback when Facebook is blocked. */
function FacebookPlaceholder() {
  return (
    <div
      className="flex w-full flex-col items-start gap-3 rounded-2xl bg-white p-5"
      style={{ height: FACEBOOK_PAGE_HEIGHT }}
    >
      <h2 className="text-lg font-bold">Ми у Facebook</h2>
      <p className="text-sm text-gray-600">Новини агентства та корисні поради зі страхування.</p>
      <a
        href={facebookPageUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary btn-sm btn focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Відкрити сторінку<span className="sr-only"> у Facebook (у новій вкладці)</span>
      </a>
    </div>
  )
}

/**
 * Facebook Page plugin that loads automatically, but off the critical path: only when it is
 * near the viewport and after the page has loaded and the main thread is idle. The SDK is ~330 kB.
 */
export default function FacebookPageFacade() {
  return (
    <LazyMount whenIdle rootMargin="200px" placeholder={<FacebookPlaceholder />}>
      {/* The plugin is 0 px tall until the SDK parses it: keep the space reserved. */}
      <div style={{ minHeight: FACEBOOK_PAGE_HEIGHT }}>
        <FacebookPage />
      </div>
    </LazyMount>
  )
}

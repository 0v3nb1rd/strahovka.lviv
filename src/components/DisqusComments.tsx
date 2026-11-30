'use client'

import { DiscussionEmbed } from 'disqus-react'

/** One Disqus thread per article: `commentThread()` in lib/blog-url.ts builds it. */
export type CommentThread = { identifier: string; url: string; title: string }

export default function DisqusComments({ thread }: { thread: CommentThread }) {
  return <DiscussionEmbed shortname="strahovka-lviv" config={thread} />
}

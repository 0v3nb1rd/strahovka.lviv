'use client'

import dynamic from 'next/dynamic'

// `ssr: false` is only allowed in Client Components (Next 15+), so the dynamic import lives here.
const DisqusComments = dynamic(() => import('@/components/DisqusComments'), { ssr: false })

export default DisqusComments

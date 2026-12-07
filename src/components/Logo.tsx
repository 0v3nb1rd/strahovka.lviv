import Image from 'next/image'
import Link from 'next/link'

import siteConfig from '@/config/site'
import { cn } from '@/lib/utils'

export const Logo = ({ className, isHeader }: { className?: string; isHeader?: boolean }) => {
  return (
    <Link
      href="/"
      // The text next to the picture is hidden on small screens: name the link itself.
      aria-label={`${siteConfig.siteName} — на головну`}
      className={cn(
        'inline-flex flex-none items-center gap-2 rounded-xl p-2 text-lg font-black italic focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-xl:mr-auto',
        className
      )}
    >
      <Image src={siteConfig.logo_src} alt="" width={64} height={64} className="h-[52px] w-auto transition-all" />
      {/* shadow primary */}
      <span className={`logo__text relative z-10 -mr-5 contents ${isHeader ? 'max-sm:hidden' : ''}`}>
        {siteConfig.siteName}
      </span>
    </Link>
  )
}

'use client'

import { useEffect, useState, forwardRef } from 'react'

import { cn } from '@/lib/utils'

import { Logo } from '../Logo'
import Nav from '../Nav'
import MobileMenu from '../MobileMenu'

import PhoneList from '@/components/PhoneList'


const Header = forwardRef<HTMLElement>(() => {
  const [scrolled, setScrolled] = useState(false)

  // The page scrolls the window (the daisyUI drawer that used to scroll it is gone).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={cn('sticky top-0 z-30 flex h-0 w-full justify-center', scrolled && 'scrolled')}>
      <div className="wrap container">
        <nav className="my-4 flex items-center justify-between rounded-2xl bg-white px-2 py-1 text-base backdrop-blur-lg transition-all">
          <MobileMenu className="flex-none xl:hidden" />

          <Logo isHeader />

          <Nav className="hidden items-center gap-4 xl:flex" />

          <div className="flex gap-4">
            <PhoneList className="mr-4 hidden xl:block" />

          </div>
        </nav>
      </div>
    </header>
  )
})

Header.displayName = 'Header'

export default Header

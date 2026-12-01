'use client'

import { BURGER_ID, DRAWER_ID, setDrawerOpen, useDrawerOpen } from './drawerState'

/** Opens the mobile menu (a real button: a <label> for the checkbox is not reachable by keyboard). */
export const Burger = ({ ...rest }) => {
  const open = useDrawerOpen()
  return (
    <div {...rest}>
      <button
        id={BURGER_ID}
        type="button"
        aria-label={open ? 'Закрити меню' : 'Відкрити меню'}
        aria-expanded={open}
        aria-controls={`${DRAWER_ID}-panel`}
        onClick={() => setDrawerOpen(!open)}
        className="btn-ghost btn-square btn"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          className="inline-block h-6 w-6 stroke-current"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
        </svg>
      </button>
    </div>
  )
}

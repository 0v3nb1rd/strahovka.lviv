import { DrawerAdm } from './components'
import { getSession } from '@/lib/auth/session'
import '@/styles/globals.scss'

type propType = {
  children: React.ReactNode
}

export const metadata = {
  title: 'Admin panel',
  description: 'This is an admin panel',
}

export default async function RootLayout(props: propType) {
  // proxy.ts and each page enforce access; the layout only needs the user for the menu. Fresh, like
  // the page guard (one cached DB read per request), so the menu matches the current role.
  const session = await getSession({ fresh: true })

  return (
    // Browser extensions add attributes to <html> before hydration; this only silences that element.
    <html lang="uk" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <div className="drawer-mobile drawer">
          <input id="drawer-adm" type="checkbox" className="drawer-toggle" />
          <div className="drawer-content">
            <label htmlFor="drawer-adm" className="btn-primary drawer-button btn lg:hidden">
              Open drawer
            </label>
            {props.children}
          </div>
          <DrawerAdm user={session ? { name: session.user.name, role: session.user.role } : null} />
        </div>
      </body>
    </html>
  )
}

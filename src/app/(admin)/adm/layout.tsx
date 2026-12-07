import { DrawerAdm } from './components'
import { getSession } from '@/lib/auth/session'
import '@/styles/admin.css'

type propType = {
  children: React.ReactNode
}

export const metadata = {
  title: 'Адмінка | Strahovka.lviv',
  robots: { index: false, follow: false },
}

export default async function RootLayout(props: propType) {
  // proxy.ts and each page enforce access; the layout only needs the user for the menu. Fresh, like
  // the page guard (one cached DB read per request), so the menu matches the current role.
  const session = await getSession({ fresh: true })

  return (
    // Browser extensions add attributes to <html> before hydration; this only silences that element.
    <html lang="uk" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        {/* daisyUI 5: the side menu is always open from lg; below, a checkbox toggles it. */}
        <div className="drawer lg:drawer-open">
          <input id="drawer-adm" type="checkbox" className="drawer-toggle" />
          <div className="drawer-content">
            <label htmlFor="drawer-adm" className="drawer-button btn btn-primary m-4 lg:hidden">
              Меню
            </label>
            {props.children}
          </div>
          <DrawerAdm user={session ? { name: session.user.name, role: session.user.role } : null} />
        </div>
      </body>
    </html>
  )
}

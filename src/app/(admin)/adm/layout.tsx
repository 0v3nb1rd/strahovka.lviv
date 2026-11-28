import Providers from '@/components/Providers'
import { DrawerAdm } from './components'
import '@/styles/globals.scss'

type propType = {
  children: React.ReactNode
}

export const metadata = {
  title: 'Admin panel',
  description: 'This is an admin panel',
}

export default function RootLayout(props: propType) {
  return (
    // Browser extensions add attributes to <html> before hydration; this only silences that element.
    <html lang="uk" suppressHydrationWarning>
      <body>
        <Providers>
          <div className="drawer drawer-mobile">
            <input id="drawer-adm" type="checkbox" className="drawer-toggle" />
            <div className="drawer-content">
              <label htmlFor="drawer-adm" className="btn-primary drawer-button btn lg:hidden">
                Open drawer
              </label>
              {props.children}
            </div>
            <DrawerAdm />
          </div>
        </Providers>
      </body>
    </html>
  )
}

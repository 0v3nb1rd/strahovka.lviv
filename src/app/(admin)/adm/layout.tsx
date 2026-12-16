// Site styles only for the service page preview (a dialog on <body>, outside the admin): the admin's
// own styles are scoped under [data-ovbi] and prefixed (`ovbi:`), so the two do not mix.
import '@/styles/site.css'
import '@ovbi/cms/styles.css'

export const metadata = {
  title: 'Адмінка | Strahovka.lviv',
  robots: { index: false, follow: false },
}

// Root layout of the admin (OvBi CMS). The admin app, the sign-in pages and the site's own admin pages
// (services, leads in `(site)`) all render inside it.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Browser extensions add attributes to <html> before hydration; this only silences that element.
    <html lang="uk" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}

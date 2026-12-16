import { adminMetadata, createAdminPage } from '@ovbi/cms/admin'

import { cms } from '@/lib/cms'

// The OvBi CMS admin: sign-in, dashboard, articles, media, users, redirects, settings.
export const metadata = { ...adminMetadata, title: 'Адмінка | Strahovka.lviv' }
export default createAdminPage(cms)

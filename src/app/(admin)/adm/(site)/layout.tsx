import { createAdminLayout } from '@ovbi/cms/admin'

import { cms } from '@/lib/cms'

// The admin menu and header around the site's own admin pages (services, leads).
export default createAdminLayout(cms)

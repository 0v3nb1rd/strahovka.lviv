import { defineConfig } from '@ovbi/cms'

// OvBi CMS options without the database or secrets: proxy.ts imports this file too.
export default defineConfig({
  siteName: 'Страхування Львів',
  adminPath: '/adm',
  apiPath: '/api/cms',
  // Kept from the site's own Better Auth: the Google redirect URI and signed-in sessions stay valid.
  authPath: '/api/auth',
  cookiePrefix: 'better-auth',
  locales: ['uk'],
  adminLocale: 'uk',
  contentTypes: ['post'],
  // A changed address of a published article gets an automatic redirect from the old one.
  urls: {
    content: ({ type, slug, category }) => (type === 'post' && category ? `/blog/${category}/${slug}/` : null),
  },
  // The site's own resources: leads (/adm/leads) and service pages (/adm/services).
  permissions: { lead: ['view', 'retry'], service: ['edit'] },
  roles: {
    manager: { lead: ['view', 'retry'] },
    admin: { lead: ['view', 'retry'], service: ['edit'] },
  },
  admin: {
    sections: [
      { path: 'services', label: { uk: 'Послуги', en: 'Services' }, icon: 'briefcase', permissions: { service: ['edit'] } },
      { path: 'leads', label: { uk: 'Заявки', en: 'Leads' }, icon: 'inbox', permissions: { lead: ['view'] } },
    ],
  },
})

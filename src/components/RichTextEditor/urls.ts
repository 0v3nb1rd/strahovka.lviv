// Addresses the editor accepts in its link and image dialogs and keeps from pasted HTML.
// A page of this site is a path from the root (`/contacts/`); `//host` is another site, so it
// needs a scheme like any external address.

const SITE_PATH = /^\/(?!\/)\S*$/

/** Link: http(s), mailto, tel, or a path on this site. */
export const isLinkUrl = (url: string): boolean =>
  SITE_PATH.test(url) || /^(https?:\/\/\S+|mailto:\S+|tel:[+\d][\d\s()-]*)$/i.test(url)

/** Image: http(s) or a file on this site (`/photos/…`); not file://, data: or a bare file name. */
export const isImageUrl = (url: string): boolean => SITE_PATH.test(url) || /^https?:\/\/\S+$/i.test(url)

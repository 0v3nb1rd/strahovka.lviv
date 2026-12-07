// Redirects of the site (next.config.js `redirects()`): old addresses → current pages.
// Kept apart from the config so the future CMS «Редиректи» section can import this list into its
// table with one script; until then they are edited here. Sources without the trailing slash match
// both forms (trailingSlash: true).

/** @type {import('next/dist/lib/load-custom-routes').Redirect[]} */
module.exports = [
  //!------------------- 	Services 	------------------------//
  {
    source: '/sample-page',
    destination: '/services',
    permanent: true,
  },
  {
    source: '/sample-page/avtostrahuvannya',
    destination: '/services/car-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/avtostrahuvannya/:slug',
    destination: '/services/car-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/strahuvannya-zdorovya',
    destination: '/services/life-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/strahuvannya-zhittya/',
    destination: '/services/life-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/strahuvannya-majna',
    destination: '/services/property-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/strahuvannya-majna/:slug',
    destination: '/services/property-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/turistichne-strahuvannya',
    destination: '/services/tourist-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/strahuvannya-dlya-biznesu',
    destination: '/services/business-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/strahuvannya-vidpovidal-nosti',
    destination: '/services/responsibility-insurance',
    permanent: true,
  },
  {
    source: '/sample-page/strahuvannya-domashnih-tvarin',
    destination: '/services/animal-insurance',
    permanent: true,
  },
  //!-------------------  	News 	 			--------------------------//
  {
    source: '/category/news',
    destination: '/blog',
    permanent: true,
  },
  // Article #2: the 2016 news about russia was replaced with a how-to in «Поради» (04.12.2026).
  {
    source: '/blog/news/avtomobilistam-rosiyi-dovedetsya-zaminiti-vsi-polisi-osatsv-z-1-lipnya-2016-roku',
    destination: '/blog/tips/yak-pereviryty-polis-avtotsyvilky-za-kilka-khvylyn/',
    permanent: true,
  },
  // Duplicates of other articles, hidden as drafts (04.12.2026): their addresses lead to the originals.
  {
    source: '/blog/news/iti-po-osatsv-v-ukrayini-budut-privedeni-do-standartiv-iesc',
    destination: '/blog/news/limiti-po-osatsv-v-ukrayini-budut-privedeni-do-standartiv-ies/',
    permanent: true,
  },
  {
    source: '/blog/news/v-ukrayini-v-2016-rotsi-potribno-vvesti-medstrakhuvannya-vsikh-gromadyan-premierr',
    destination: '/blog/news/v-ukrayini-v-2016-rotsi-potribno-vvesti-medstrakhuvannya-vsikh-gromadyan-premier/',
    permanent: true,
  },
  //!-------------------  Cooperation 	--------------------------//
  {
    source: '/spivpratsya',
    destination: '/cooperation',
    permanent: true,
  },
  {
    source: '/spivpratsya/strahovim-agentam',
    destination: '/cooperation',
    permanent: true,
  },
  //!-------------------  Contacts 		 	--------------------------//
  {
    source: '/nashi-kontakti',
    destination: '/contacts',
    permanent: true,
  },
  {
    source: '/napishit-nam-2',
    destination: '/contacts',
    permanent: true,
  },
]

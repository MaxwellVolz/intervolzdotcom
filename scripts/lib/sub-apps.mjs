// The standalone apps exported into public/. The one list behind the sitemap,
// llms.txt and the analytics injection; sub-apps.test.mjs fails when a directory
// under public/ is neither listed here nor exempt.

/** Indexable portfolio pieces, in the sitemap and llms.txt. */
export const SUB_APPS = [
  'axisrecall',
  'crazytaxi',
  'emdash-observer',
  'gpane',
  'humanitythruhousing',
  'mundi',
  'sollewitt',
  'theperfectcircle',
  'wassuh',
];

// `livinghub` duplicates `humanitythruhousing`, which is the fuller build (it
// carries the /cities/ subtree), so it stays out of the sitemap. It is still
// reachable, and worth knowing about if anyone lands there, so it is measured.
/** Every app that gets the GA snippet. */
export const SUB_APP_DIRS = [...SUB_APPS, 'livinghub'];

/**
 * Directories with an index.html that are not measured: admin is an
 * authenticated editing surface, not a page with an audience, and
 * zero-to-webapp-with-claude is a 0s redirect stub, too fast to report anything.
 */
export const EXEMPT_DIRS = ['admin', 'zero-to-webapp-with-claude'];

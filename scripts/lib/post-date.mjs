// The calendar day a post is dated, as YYYY-MM-DD. Shared by the pages and the
// sitemap; plain .mjs so the prebuild script can import it too.

const PACIFIC_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Taking the UTC day of the instant dates an evening post tomorrow, so the day
 * comes from the author's zone. A date-only value has no zone to convert from
 * and is used as written. YAML parses it to UTC midnight, which is also 16:00
 * PST, so the file's own text decides which of the two it was.
 *
 * @param {Date | string | null | undefined} date frontmatter `date`, parsed
 * @param {string} source raw text of the post file
 * @returns {string}
 */
export function postDay(date, source) {
  if (!date) return '';
  const instant = new Date(date);
  // First match only: the frontmatter comes before anything in the body.
  const written = source.match(/^date:(.*)$/m)?.[1] ?? '';
  const dateOnly = /^\s*(['"]?)\d{4}-\d{2}-\d{2}\1\s*(#.*)?$/.test(written);
  return dateOnly
    ? instant.toISOString().slice(0, 10)
    : PACIFIC_DAY.format(instant);
}

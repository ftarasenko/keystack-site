// SITE_URL is the public address of the site root, including the base path:
//   https://<user>.github.io/<repo>/   or   https://example.org/
// BASE_PATH overrides the path part (rarely needed).
export const siteUrl = (process.env.SITE_URL || 'http://localhost:4321/').replace(/\/?$/, '/');
export const requireSiteUrl = () => Boolean(process.env.CI) && !process.env.SITE_URL;
const rawBase = process.env.BASE_PATH ?? new URL(siteUrl).pathname;
const trimmed = rawBase.replace(/^\/+|\/+$/g, '');
export const base = trimmed ? `/${trimmed}/` : '/';

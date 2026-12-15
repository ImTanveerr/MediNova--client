/** Page search params as Next.js passes them to a server page. */
export type PageSearchParams = { [key: string]: string | string[] | undefined };

/**
 * Turns a page's search params back into a query string for the API, keeping repeated keys
 * (?status=A&status=B) and skipping empty ones.
 */
export const toQueryString = (params: PageSearchParams): string =>
  Object.entries(params)
    .flatMap(([key, value]) =>
      value === undefined ? [] : (Array.isArray(value) ? value : [value]).map((v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`),
    )
    .join("&");

import type {ContentfulStatusCode} from 'hono/utils/http-status';

/** An error the caller may read. Anything else that is thrown becomes a plain 500. */
export class Failure extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    readonly code: string,
    message: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
  }
}

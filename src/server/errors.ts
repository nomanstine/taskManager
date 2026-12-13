/** `code` is a key under "errors" in the locale file. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code);
  }
}

export const notFound = () => new ApiError(404, "notFound");

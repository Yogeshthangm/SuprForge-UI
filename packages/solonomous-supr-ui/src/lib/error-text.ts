/**
 * What a person is told of an error: its own message, or a plain sentence where it has none. A failure of the browser
 * itself ("Failed to fetch", a broken answer, a slip in the code) is not in words for a person, so it gets the plain
 * sentence too.
 */
export function errorText(error: unknown): string {
  if (typeof error === "string" && error) return error
  if (error instanceof Error && error.message && !isBrowsersOwn(error))
    return error.message
  return "Something went wrong. Try again."
}

const isBrowsersOwn = (error: Error): boolean =>
  error instanceof TypeError ||
  error instanceof SyntaxError ||
  error instanceof RangeError ||
  error instanceof ReferenceError ||
  (typeof DOMException !== "undefined" && error instanceof DOMException)

/** What a person is told of an error: its own message, or a plain sentence where it has none. */
export function errorText(error: unknown): string {
  if (typeof error === "string" && error) return error
  if (error instanceof Error && error.message) return error.message
  return "Something went wrong. Try again."
}

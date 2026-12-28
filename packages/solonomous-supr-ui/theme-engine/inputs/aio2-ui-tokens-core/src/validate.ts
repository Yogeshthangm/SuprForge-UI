/**
 * Token validation helpers. Parses an unknown input against `TokenSchema` and
 * returns a `Result` (discriminated union) so callers can branch without
 * try/catch.
 */
import { TokenSchema, type Tokens } from './schema.ts';

import type { ZodIssue } from 'zod';

export type Ok<T> = { readonly ok: true; readonly value: T };
export type Err<E> = { readonly ok: false; readonly error: E };
export type Result<T, E> = Ok<T> | Err<E>;

export type ValidationError = { readonly issues: readonly ZodIssue[] };

/**
 * Parse an arbitrary input against the token schema.
 *
 * Success: `{ ok: true, value: Tokens }`.
 * Failure: `{ ok: false, error: { issues } }` — the raw Zod issues, with the
 * dotted-path available via `issue.path`.
 */
export const validateTokens = (input: unknown): Result<Tokens, ValidationError> => {
  const result = TokenSchema.safeParse(input);
  if (result.success) {
    return { ok: true, value: result.data };
  }
  return { ok: false, error: { issues: result.error.issues } };
};

/**
 * Render a list of Zod issues as a human-readable multi-line string. Each
 * line begins with the dotted-path and ends with the message.
 */
export const explainIssues = (issues: readonly ZodIssue[]): string => {
  if (issues.length === 0) return 'No issues.';
  return issues
    .map((issue) => {
      const path = issue.path.length === 0 ? '<root>' : issue.path.join('.');
      return `- ${path}: ${issue.message}`;
    })
    .join('\n');
};

// hooks/errorMessages.ts – turns error kinds into plain words (C4, D9). The user never sees raw error text.
// Each message says what happened and what the user can do; errors are the system's problem.
import { ApiError } from '../api/museum';
import type { ApiErrorKind } from '../api/types';

export type FriendlyError = { title: string; message: string };

export function errorKindOf(e: unknown): ApiErrorKind {
  return e instanceof ApiError ? e.kind : 'offline';
}

export function friendlyError(kind: ApiErrorKind, what: 'search' | 'artwork' | 'more'): FriendlyError {
  switch (kind) {
    case 'offline':
      return {
        title: 'No internet connection',
        message:
          what === 'artwork'
            ? 'The details need a network. Your saved works still open without one.'
            : 'Check your connection and try again. Your saved works still open without a network.',
      };
    case 'timeout':
      return {
        title: 'The museum is answering slowly',
        message: 'The connection may be weak. Try again in a moment.',
      };
    case 'notFound':
      return {
        title: 'Artwork not found',
        message: 'The museum no longer has this artwork online. Go back and choose another one.',
      };
    case 'rejected':
      if (what !== 'artwork') {
        return {
          title: 'The museum could not search for this',
          message: 'Some characters are not accepted. Try plain words, such as “cat” or “tree”.',
        };
      }
      return {
        title: 'The museum could not answer',
        message: 'This is a problem on the museum’s side, not yours. Try again in a moment.',
      };
    case 'server':
    case 'badData':
    default:
      return {
        title: 'The museum could not answer',
        message: 'This is a problem on the museum’s side, not yours. Try again in a moment.',
      };
  }
}

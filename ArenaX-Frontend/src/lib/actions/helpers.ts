import { ApiError } from '../api';
import type { ActionResult } from '../types';

export function fail(error: unknown): ActionResult {
  if (error instanceof ApiError) {
    return { ok: false, message: error.message };
  }
  return { ok: false, message: 'Something went wrong. Please try again.' };
}

export function done(message: string): ActionResult {
  return { ok: true, message };
}

import { storage } from "../utils/storage";

const STORAGE_KEY = "login-attempts";
const MAX_FAILED_LOGINS = 5;
const BLOCK_DURATION_MS = 5 * 60 * 1000;

interface LoginAttempts {
  failedCount: number;
  blockedUntil: number | null;
}

type AttemptsByAccount = Record<string, LoginAttempts>;

const normalize = (email: string): string => email.trim().toLowerCase();

const readAll = (): AttemptsByAccount =>
  storage.get<AttemptsByAccount>(STORAGE_KEY) ?? {};

export const loginAttempts = {
  /** Milliseconds until the account can try again, or 0 when it is not blocked. */
  blockedFor: (email: string, now: number = Date.now()): number => {
    const blockedUntil = readAll()[normalize(email)]?.blockedUntil ?? 0;
    return Math.max(0, blockedUntil - now);
  },

  recordFailure: (email: string, now: number = Date.now()): void => {
    const account = normalize(email);
    const all = readAll();
    const previous = all[account];
    const blockExpired =
      previous?.blockedUntil != null && previous.blockedUntil <= now;
    const failedCount = blockExpired ? 1 : (previous?.failedCount ?? 0) + 1;

    all[account] = {
      failedCount,
      blockedUntil:
        failedCount >= MAX_FAILED_LOGINS ? now + BLOCK_DURATION_MS : null,
    };
    storage.set(STORAGE_KEY, all);
  },

  recordSuccess: (email: string): void => {
    const all = readAll();
    delete all[normalize(email)];
    storage.set(STORAGE_KEY, all);
  },
};

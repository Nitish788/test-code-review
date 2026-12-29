import { loginAttempts } from "../app/shared/services/login-attempts";

const EMAIL = "user@example.com";
const NOW = 1_700_000_000_000;

const fail = (times: number) => {
  for (let i = 0; i < times; i++) loginAttempts.recordFailure(EMAIL, NOW);
};

describe("loginAttempts", () => {
  beforeEach(() => localStorage.clear());

  it("allows login after four failed attempts", () => {
    fail(4);
    expect(loginAttempts.blockedFor(EMAIL, NOW)).toBe(0);
  });

  it("blocks the account after five failed attempts", () => {
    fail(5);
    expect(loginAttempts.blockedFor(EMAIL, NOW)).toBeGreaterThan(0);
    expect(loginAttempts.blockedFor(" User@Example.com ", NOW)).toBeGreaterThan(0);
  });

  it("starts counting again once the block ends", () => {
    fail(5);
    const later = NOW + loginAttempts.blockedFor(EMAIL, NOW);
    expect(loginAttempts.blockedFor(EMAIL, later)).toBe(0);
    loginAttempts.recordFailure(EMAIL, later);
    expect(loginAttempts.blockedFor(EMAIL, later)).toBe(0);
  });

  it("clears failed attempts after a successful login", () => {
    fail(4);
    loginAttempts.recordSuccess(EMAIL);
    fail(1);
    expect(loginAttempts.blockedFor(EMAIL, NOW)).toBe(0);
  });
});

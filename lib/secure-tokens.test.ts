/**
 * Unit tests for Secure Tokens module
 */

import { describe, it, expect } from "vitest";
import { generateSecureToken } from "./secure-tokens";

describe("generateSecureToken", () => {
  it("should generate a URL-safe token", () => {
    const token = generateSecureToken();

    // Base64url tokens should only contain these characters
    const urlSafeRegex = /^[A-Za-z0-9_-]+$/;
    expect(token).toMatch(urlSafeRegex);
  });

  it("should generate tokens of expected length", () => {
    const token = generateSecureToken();

    // 32 bytes of randomBytes encoded as base64url = 43 characters
    expect(token.length).toBe(43);
  });

  it("should generate unique tokens", () => {
    const tokens = new Set();
    const iterations = 1000;

    for (let i = 0; i < iterations; i++) {
      tokens.add(generateSecureToken());
    }

    // All tokens should be unique
    expect(tokens.size).toBe(iterations);
  });

  it("should not contain unsafe URL characters", () => {
    const token = generateSecureToken();

    // Should not contain +, /, or =
    expect(token).not.toContain("+");
    expect(token).not.toContain("/");
    expect(token).not.toContain("=");
  });

  it("should have high entropy (statistical test)", () => {
    const token = generateSecureToken();
    const uniqueChars = new Set(token.split(""));

    // A 43-character random string should have many unique characters
    // Expect at least 20 different characters (low bar for randomness)
    expect(uniqueChars.size).toBeGreaterThan(20);
  });
});

// Note: Integration tests for createTokenForCalculation, validateToken, and revokeOldTokens
// would require database mocking and are better suited for integration tests.
// These functions are primarily database operations and should be tested with:
// 1. A test database
// 2. Database mocking (e.g., vi.mock())
// 3. Integration test environment

describe("Token functions smoke tests", () => {
  it("should export createTokenForCalculation function", async () => {
    const secureTokens = await import("./secure-tokens");
    expect(typeof secureTokens.createTokenForCalculation).toBe("function");
  });

  it("should export validateToken function", async () => {
    const secureTokens = await import("./secure-tokens");
    expect(typeof secureTokens.validateToken).toBe("function");
  });

  it("should export revokeOldTokens function", async () => {
    const secureTokens = await import("./secure-tokens");
    expect(typeof secureTokens.revokeOldTokens).toBe("function");
  });
});

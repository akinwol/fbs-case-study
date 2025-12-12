import { db } from "@/lib/drizzle";
import { secureTokens, taxCalculations } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { randomBytes } from "crypto";
import { appConfig } from "@/lib/config";

/**
 * Generates a cryptographically secure random token
 *
 * Uses Node.js crypto.randomBytes with 32 bytes of entropy,
 * encoded as base64url for URL-safe usage.
 *
 * @returns A 43-character URL-safe random string
 */
export function generateSecureToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Creates a secure token for accessing a tax calculation
 *
 * Generates a cryptographically secure token and stores it in the database
 * with an expiration time. Used for time-limited patient access to tax receipts.
 *
 * @param taxCalculationId - UUID of the tax calculation to grant access to
 * @param expiresInMinutes - Optional token lifetime in minutes (defaults to appConfig.tokens.expiryMinutes)
 * @returns The generated token string (43 characters, URL-safe)
 *
 * @example
 * ```typescript
 * const token = await createTokenForCalculation("calc-123", 10080); // 7 days
 * const link = `https://app.com/tax-receipt/${token}`;
 * ```
 */
export async function createTokenForCalculation(
  taxCalculationId: string,
  expiresInMinutes?: number
): Promise<string> {
  const token = generateSecureToken();
  const expiry = expiresInMinutes || appConfig.tokens.expiryMinutes;

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + expiry);

  await db.insert(secureTokens).values({
    token,
    taxCalculationId,
    expiresAt,
  });

  return token;
}

/**
 * Validates a token and returns associated tax calculation data
 *
 * Checks if the token exists, is not revoked, and is not expired.
 * Marks the token as used on first successful validation.
 *
 * @param token - The token string to validate
 * @returns Validation result object with:
 *   - `valid`: boolean indicating if token is valid
 *   - `reason`: "invalid" | "revoked" | "expired" | null
 *   - `data`: tax calculation data if token exists (null for invalid tokens)
 *
 * @example
 * ```typescript
 * const result = await validateToken("abc123...");
 * if (result.valid && result.data) {
 *   // Show tax receipt
 *   console.log(result.data.calculatedCredit);
 * } else if (result.reason === "expired") {
 *   // Show "request new link" form
 * }
 * ```
 */
export async function validateToken(token: string) {
  const now = new Date();

  const [result] = await db
    .select({
      tokenId: secureTokens.id,
      taxCalculationId: secureTokens.taxCalculationId,
      expiresAt: secureTokens.expiresAt,
      isRevoked: secureTokens.isRevoked,
      usedAt: secureTokens.usedAt,
      // Tax calculation data
      customerId: taxCalculations.customerId,
      email: taxCalculations.email,
      name: taxCalculations.name,
      taxYear: taxCalculations.taxYear,
      totalPaid: taxCalculations.totalPaid,
      eligibleAmount: taxCalculations.eligibleAmount,
      calculatedCredit: taxCalculations.calculatedCredit,
      details: taxCalculations.details,
      createdAt: taxCalculations.createdAt,
    })
    .from(secureTokens)
    .innerJoin(
      taxCalculations,
      eq(secureTokens.taxCalculationId, taxCalculations.id)
    )
    .where(eq(secureTokens.token, token));

  if (!result) {
    return { valid: false, reason: "invalid" as const, data: null };
  }

  // Check if token is revoked
  if (result.isRevoked === 1) {
    return { valid: false, reason: "revoked" as const, data: null };
  }

  // Check if token is expired
  if (result.expiresAt < now) {
    return { valid: false, reason: "expired" as const, data: result };
  }

  // Mark token as used (first access)
  if (!result.usedAt) {
    await db
      .update(secureTokens)
      .set({ usedAt: new Date() })
      .where(eq(secureTokens.id, result.tokenId));
  }

  return { valid: true, reason: null, data: result };
}

/**
 * Revokes all existing active tokens for a tax calculation
 *
 * Called before generating a new token to invalidate old links.
 * Only affects non-revoked tokens for the specified tax calculation.
 *
 * @param taxCalculationId - UUID of the tax calculation whose tokens should be revoked
 *
 * @example
 * ```typescript
 * // When patient requests a new link
 * await revokeOldTokens(taxCalcId);  // Invalidate old links
 * const newToken = await createTokenForCalculation(taxCalcId);  // Generate new one
 * ```
 */
export async function revokeOldTokens(taxCalculationId: string): Promise<void> {
  await db
    .update(secureTokens)
    .set({ isRevoked: 1 })
    .where(
      and(
        eq(secureTokens.taxCalculationId, taxCalculationId),
        eq(secureTokens.isRevoked, 0)
      )
    );
}

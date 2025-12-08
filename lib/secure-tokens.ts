import { db } from "@/lib/drizzle";
import { secureTokens, taxCalculations } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { randomBytes } from "crypto";
import { appConfig } from "@/lib/config";

/**
 * Generate a cryptographically secure random token
 */
export function generateSecureToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Create a secure token for a tax calculation
 * @param taxCalculationId - The ID of the tax calculation
 * @param expiresInMinutes - How long the token should be valid (default from config)
 * @returns The generated token string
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
 * Validate a token and return the associated tax calculation data
 * @param token - The token to validate
 * @returns Tax calculation data if valid, null otherwise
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
 * Revoke all existing tokens for a tax calculation
 * @param taxCalculationId - The ID of the tax calculation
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

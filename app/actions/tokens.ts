"use server";

import { db } from "@/lib/drizzle";
import { emails, taxCalculations, secureTokens } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { createTokenForCalculation, revokeOldTokens } from "@/lib/secure-tokens";
import { Resend } from "resend";
import OFTTCNotificationEmail from "@/emails/ofttc-notification-only";

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Request a new secure link for viewing tax calculation
 * @param email - The email address to send the new link to
 * @param oldToken - The expired token
 */
export async function requestNewLink(email: string, oldToken: string) {
  try {
    // Find the tax calculation associated with the old token
    const [tokenData] = await db
      .select({
        taxCalculationId: secureTokens.taxCalculationId,
        calcEmail: taxCalculations.email,
        calcName: taxCalculations.name,
        taxYear: taxCalculations.taxYear,
      })
      .from(secureTokens)
      .innerJoin(
        taxCalculations,
        eq(secureTokens.taxCalculationId, taxCalculations.id)
      )
      .where(eq(secureTokens.token, oldToken));

    if (!tokenData) {
      return {
        success: false,
        error: "Invalid token",
      };
    }

    // Verify email matches
    if (tokenData.calcEmail.toLowerCase() !== email.toLowerCase()) {
      return {
        success: false,
        error: "Email does not match our records",
      };
    }

    // Revoke old tokens and create new one
    await revokeOldTokens(tokenData.taxCalculationId);
    const newToken = await createTokenForCalculation(tokenData.taxCalculationId);

    const portalLink = `${
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    }/tax-receipt/${newToken}`;

    // Send new email with new link
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: email,
      subject: `Your ${tokenData.taxYear} OFTTC Tax Credit Information`,
      react: OFTTCNotificationEmail({
        patientName: tokenData.calcName || "Valued Patient",
        taxYear: tokenData.taxYear,
        portalLink,
      }),
    });

    if (result.error) {
      return {
        success: false,
        error: result.error.message,
      };
    }

    return {
      success: true,
      message: "New link sent to your email",
    };
  } catch (error) {
    console.error("Error requesting new link:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to send new link",
    };
  }
}

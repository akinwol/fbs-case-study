"use server";

import { db } from "@/lib/drizzle";
import { emails, taxCalculations } from "@/lib/schema";
import { eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { Resend } from "resend";
import OFTTCNotificationEmail from "@/emails/ofttc-notification-only";
import {
  createTokenForCalculation,
  revokeOldTokens,
} from "@/lib/secure-tokens";

const resend = new Resend(process.env.RESEND_API_KEY);

// Type definitions
type EmailData = {
  emailId: string;
  recipientEmail: string;
  recipientName: string | null;
  customerId: string;
  taxYear: number;
  calculatedCredit: string | null;
  totalPaid: string | null;
  eligibleAmount: string | null;
  taxCalculationId: string;
};

/**
 * Consolidated function to send email via Resend and update database status
 */
async function sendEmailAndUpdateStatus(emailData: EmailData): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    // Revoke old tokens and create new secure token
    await revokeOldTokens(emailData.taxCalculationId);
    const token = await createTokenForCalculation(emailData.taxCalculationId);

    const portalLink = `${
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    }/tax-receipt/${token}`;

    // Send email using Resend
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: emailData.recipientEmail,
      subject: `Your ${emailData.taxYear} OFTTC Tax Credit Information`,
      react: OFTTCNotificationEmail({
        patientName: emailData.recipientName || "Valued Patient",
        taxYear: emailData.taxYear,
        portalLink,
      }),
    });

    // Handle result - update DB based on success or error
    if (result.error) {
      await db
        .update(emails)
        .set({
          status: "failed",
          errorMessage: result.error.message,
          updatedAt: new Date(),
        })
        .where(eq(emails.id, emailData.emailId));

      return { success: false, error: result.error.message };
    }

    if (result.data) {
      await db
        .update(emails)
        .set({
          status: "sent",
          sentAt: new Date(),
          updatedAt: new Date(),
          resendMessageId: result.data.id,
          errorMessage: null,
        })
        .where(eq(emails.id, emailData.emailId));

      return { success: true };
    }

    // Fallback if no data or error (shouldn't happen)
    throw new Error("Unexpected Resend response");
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    // Update email status to failed
    await db
      .update(emails)
      .set({
        status: "failed",
        errorMessage,
        updatedAt: new Date(),
      })
      .where(eq(emails.id, emailData.emailId));

    return { success: false, error: errorMessage };
  }
}

export async function createPendingEmails() {
  try {
    // Find all tax calculations that don't have email records
    const calcsWithoutEmails = await db
      .select({
        id: taxCalculations.id,
        customerId: taxCalculations.customerId,
        email: taxCalculations.email,
        name: taxCalculations.name,
        taxYear: taxCalculations.taxYear,
        calculatedCredit: taxCalculations.calculatedCredit,
      })
      .from(taxCalculations)
      .leftJoin(emails, eq(taxCalculations.id, emails.taxCalculationId))
      .where(isNull(emails.id));

    if (calcsWithoutEmails.length === 0) {
      return {
        success: true,
        message: "No tax calculations need email setup",
        count: 0,
      };
    }

    // Create email records for all calculations without emails
    const emailRecords = calcsWithoutEmails.map((calc) => ({
      type: "ofttc_notification" as const,
      taxCalculationId: calc.id,
      recipientEmail: calc.email,
      recipientName: calc.name,
      status: "pending" as const,
    }));

    await db.insert(emails).values(emailRecords);

    // Revalidate pages to show updated data
    revalidatePath("/calculations");
    revalidatePath("/emails");

    return {
      success: true,
      message: `Created ${calcsWithoutEmails.length} pending email records`,
      count: calcsWithoutEmails.length,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to create pending emails",
    };
  }
}

export async function sendPendingEmails() {
  try {
    // Fetch all pending emails with their related tax calculation data
    const pendingEmails = await db
      .select({
        emailId: emails.id,
        recipientEmail: emails.recipientEmail,
        recipientName: emails.recipientName,
        customerId: taxCalculations.customerId,
        taxYear: taxCalculations.taxYear,
        calculatedCredit: taxCalculations.calculatedCredit,
        totalPaid: taxCalculations.totalPaid,
        eligibleAmount: taxCalculations.eligibleAmount,
        taxCalculationId: taxCalculations.id,
      })
      .from(emails)
      .innerJoin(
        taxCalculations,
        eq(emails.taxCalculationId, taxCalculations.id)
      )
      .where(eq(emails.status, "pending"));

    if (pendingEmails.length === 0) {
      return {
        success: true,
        message: "No pending emails to send",
        sentCount: 0,
        failedCount: 0,
      };
    }

    let sentCount = 0;
    let failedCount = 0;

    // Send each email using the consolidated function
    for (const emailData of pendingEmails) {
      const result = await sendEmailAndUpdateStatus(emailData);

      if (result.success) {
        sentCount++;
      } else {
        failedCount++;
      }
    }

    // Revalidate pages to show updated data
    revalidatePath("/calculations");
    revalidatePath("/emails");

    return {
      success: true,
      message: `Sent ${sentCount} emails, ${failedCount} failed`,
      sentCount,
      failedCount,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to send pending emails",
    };
  }
}

export async function retryFailedEmail(emailId: string) {
  try {
    // Fetch the failed email with its related tax calculation data
    const [emailData] = await db
      .select({
        emailId: emails.id,
        recipientEmail: emails.recipientEmail,
        recipientName: emails.recipientName,
        status: emails.status,
        customerId: taxCalculations.customerId,
        taxYear: taxCalculations.taxYear,
        calculatedCredit: taxCalculations.calculatedCredit,
        totalPaid: taxCalculations.totalPaid,
        eligibleAmount: taxCalculations.eligibleAmount,
        taxCalculationId: taxCalculations.id,
      })
      .from(emails)
      .innerJoin(
        taxCalculations,
        eq(emails.taxCalculationId, taxCalculations.id)
      )
      .where(eq(emails.id, emailId));

    if (!emailData) {
      throw new Error("Email record not found");
    }

    if (emailData.status !== "failed") {
      throw new Error("Can only retry failed emails");
    }

    // Use the consolidated function to send email and update status
    const result = await sendEmailAndUpdateStatus(emailData);

    // Revalidate pages
    revalidatePath("/calculations");
    revalidatePath("/emails");

    if (result.success) {
      return {
        success: true,
        message: "Email sent successfully",
      };
    } else {
      return {
        success: false,
        error: result.error || "Failed to retry email",
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to retry email",
    };
  }
}

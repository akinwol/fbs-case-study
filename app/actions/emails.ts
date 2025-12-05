"use server";

import { db } from "@/lib/drizzle";
import { emails, taxCalculations } from "@/lib/schema";
import { eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { Resend } from "resend";
import OFTTCNotificationEmail from "@/emails/ofttc-notification-only";

const resend = new Resend(process.env.RESEND_API_KEY);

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

    // Send each email
    for (const emailData of pendingEmails) {
      try {
        // Generate a placeholder secure link (you can enhance this later)
        const secureLink = `${
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
        }/view-calculation/${emailData.customerId}`;

        // Send email using Resend
        const result = await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
          to: emailData.recipientEmail,
          subject: `Your ${emailData.taxYear} OFTTC Tax Credit Information`,
          react: OFTTCNotificationEmail({
            customerName: emailData.recipientName,
            taxYear: emailData.taxYear,
            calculatedCredit: parseFloat(emailData.calculatedCredit),
            totalPaid: parseFloat(emailData.totalPaid),
            eligibleAmount: parseFloat(emailData.eligibleAmount),
            secureLink,
          }),
        });
        if (result.error) {
          await db
            .update(emails)
            .set({
              status: "failed",
              errorMessage: result.error.message,
              updatedAt: new Date(),
            })
            .where(eq(emails.id, emailData.emailId));
          failedCount++;
        }
        // Update email status to sent
        if (result.data) {
          await db
            .update(emails)
            .set({
              status: "sent",
              sentAt: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(emails.id, emailData.emailId));

          sentCount++;
        }
      } catch (error) {
        // Update email status to failed with error message
        await db
          .update(emails)
          .set({
            status: "failed",
            errorMessage:
              error instanceof Error ? error.message : "Unknown error",
            updatedAt: new Date(),
          })
          .where(eq(emails.id, emailData.emailId));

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

    // Generate a placeholder secure link
    const secureLink = `${
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    }/view-calculation/${emailData.customerId}`;

    // Send email using Resend
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: emailData.recipientEmail,
      subject: `Your ${emailData.taxYear} OFTTC Tax Credit Information`,
      react: OFTTCNotificationEmail({
        customerName: emailData.recipientName,
        taxYear: emailData.taxYear,
        calculatedCredit: parseFloat(emailData.calculatedCredit),
        totalPaid: parseFloat(emailData.totalPaid),
        eligibleAmount: parseFloat(emailData.eligibleAmount),
        secureLink,
      }),
    });

    // Update email status to sent
    await db
      .update(emails)
      .set({
        status: "sent",
        sentAt: new Date(),
        errorMessage: null,
        updatedAt: new Date(),
      })
      .where(eq(emails.id, emailId));

    // Revalidate pages
    revalidatePath("/calculations");
    revalidatePath("/emails");

    return {
      success: true,
      message: "Email sent successfully",
    };
  } catch (error) {
    // Update email status to failed with error message
    if (emailId) {
      await db
        .update(emails)
        .set({
          status: "failed",
          errorMessage:
            error instanceof Error ? error.message : "Unknown error",
          updatedAt: new Date(),
        })
        .where(eq(emails.id, emailId));
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to retry email",
    };
  }
}

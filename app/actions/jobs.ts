"use server";

import { db } from "@/lib/drizzle";
import { jobs, users, taxCalculations } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { generateMockCustomers } from "@/lib/mock-stripe";
import { calculateOFTTC } from "@/lib/ofttc-calculator";

const MOCK_CUSTOMER_COUNT = 10;

const ERROR_MESSAGES = [
  "Database connection timeout",
  "Stripe API rate limit exceeded",
  "Invalid customer data format",
  "External service unavailable",
  "Network connection interrupted",
  "Authentication token expired",
  "Insufficient memory to process job",
];

function getRandomErrorMessage(): string {
  return ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
}

export async function simulateJobError(taxYear: number) {
  try {
    // Fetch a random admin user
    const adminUsers = await db
      .select()
      .from(users)
      .where(eq(users.isAdmin, true))
      .limit(1);

    if (adminUsers.length === 0) {
      throw new Error("No admin users found in the database");
    }

    const adminUser = adminUsers[0];

    // Create a failed job
    const [failedJob] = await db
      .insert(jobs)
      .values({
        type: "ofttc",
        status: "failed",
        taxYear,
        triggeredBy: adminUser.id,
        totalCustomers: 0,
        processedCount: 0,
        errorMessage: getRandomErrorMessage(),
      })
      .returning();

    // Revalidate pages to show updated data
    revalidatePath("/");
    revalidatePath("/calculations");

    return {
      success: true,
      job: failedJob,
    };
  } catch (error) {
    console.error("Error simulating job failure:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to simulate error",
    };
  }
}

export async function createJob(taxYear: number, retryJobId?: string) {
  try {
    // Fetch a random admin user
    const adminUsers = await db
      .select()
      .from(users)
      .where(eq(users.isAdmin, true))
      .limit(1);

    if (adminUsers.length === 0) {
      throw new Error("No admin users found in the database");
    }

    const adminUser = adminUsers[0];

    // Handle retry logic
    let jobToProcess = null;
    if (retryJobId) {
      const [existingJob] = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, retryJobId));

      if (!existingJob) {
        throw new Error("Job not found");
      }

      if (existingJob.status !== "failed") {
        throw new Error("Can only retry failed jobs");
      }

      jobToProcess = existingJob;

      // Update to processing before starting
      await db
        .update(jobs)
        .set({
          status: "processing",
          errorMessage: null,
          updatedAt: new Date(),
        })
        .where(eq(jobs.id, retryJobId));
    }

    // Run everything in a transaction
    const result = await db.transaction(async (tx) => {
      let newJob;

      if (retryJobId && jobToProcess) {
        // Use existing job for retry
        newJob = jobToProcess;
      } else {
        // 1. Create new job with status 'processing'
        [newJob] = await tx
          .insert(jobs)
          .values({
            type: "ofttc",
            status: "processing",
            taxYear,
            triggeredBy: adminUser.id,
            totalCustomers: MOCK_CUSTOMER_COUNT,
            processedCount: 0,
          })
          .returning();
      }

      // 2. Generate mock Stripe customers
      const mockCustomers = generateMockCustomers(MOCK_CUSTOMER_COUNT);

      // 3. Process each customer and save tax calculation
      for (const customer of mockCustomers) {
        const calculation = calculateOFTTC(customer.lineItems);

        await tx.insert(taxCalculations).values({
          jobId: newJob.id,
          type: "ofttc",
          customerId: customer.id,
          email: customer.email,
          name: customer.name,
          taxYear,
          totalPaid: calculation.totalPaid,
          eligibleAmount: calculation.eligibleAmount,
          calculatedCredit: calculation.calculatedCredit,
          details: calculation.categoryBreakdown,
        });
      }

      // 4. Update job to 'completed'
      const [completedJob] = await tx
        .update(jobs)
        .set({
          status: "completed",
          processedCount: MOCK_CUSTOMER_COUNT,
          completedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(jobs.id, newJob.id))
        .returning();

      return completedJob;
    });

    // Revalidate pages to show updated data
    revalidatePath("/");
    revalidatePath("/calculations");

    return {
      success: true,
      job: result,
    };
  } catch (error) {
    console.error("Error creating job:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create job",
    };
  }
}

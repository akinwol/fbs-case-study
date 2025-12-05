"use server";

import { db } from "@/lib/drizzle";
import { jobs, users, taxCalculations } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { generateMockCustomers } from "@/lib/mock-stripe";
import { calculateOFTTC } from "@/lib/ofttc-calculator";

const MOCK_CUSTOMER_COUNT = 10;

export async function createJob(taxYear: number) {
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

    // Run everything in a transaction
    const result = await db.transaction(async (tx) => {
      // 1. Create job with status 'processing'
      const [newJob] = await tx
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

    // Revalidate the home page to show updated data
    revalidatePath("/");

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

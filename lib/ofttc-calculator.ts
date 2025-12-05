/**
 * OFTTC (Ontario Fertility Treatment Tax Credit) Calculator
 *
 * Rules:
 * - Only eligible services count toward the credit
 * - Maximum eligible amount: $20,000
 * - Credit rate: 25% of eligible expenses
 * - Maximum credit: $5,000
 */

import { LineItem, ServiceType } from "./mock-stripe";

export interface CategoryBreakdown {
  eligible: Record<string, number>;
  nonEligible: Record<string, number>;
  summary: {
    totalEligible: number;
    cappedAt: number;
    creditBeforeCap: number;
    finalCredit: number;
  };
}

export interface OFTTCCalculation {
  totalPaid: string;
  eligibleAmount: string;
  calculatedCredit: string;
  categoryBreakdown: CategoryBreakdown;
}

const MAX_ELIGIBLE_AMOUNT = 20000;
const CREDIT_RATE = 0.25;
const MAX_CREDIT = 5000;

/**
 * Calculate OFTTC for a customer's line items
 */
export function calculateOFTTC(lineItems: LineItem[]): OFTTCCalculation {
  // Build category breakdown
  const eligible: Record<string, number> = {};
  const nonEligible: Record<string, number> = {};

  let totalPaid = 0;
  let totalEligible = 0;

  for (const item of lineItems) {
    totalPaid += item.amount;

    if (item.isEligible) {
      eligible[item.description] =
        (eligible[item.description] || 0) + item.amount;
      totalEligible += item.amount;
    } else {
      nonEligible[item.description] =
        (nonEligible[item.description] || 0) + item.amount;
    }
  }

  // Apply cap on eligible amount
  const cappedEligibleAmount = Math.min(totalEligible, MAX_ELIGIBLE_AMOUNT);

  // Calculate credit (25% of eligible expenses)
  const creditBeforeCap = cappedEligibleAmount * CREDIT_RATE;

  // Apply cap on credit
  const finalCredit = Math.min(creditBeforeCap, MAX_CREDIT);

  return {
    totalPaid: totalPaid.toFixed(2),
    eligibleAmount: cappedEligibleAmount.toFixed(2),
    calculatedCredit: finalCredit.toFixed(2),
    categoryBreakdown: {
      eligible,
      nonEligible,
      summary: {
        totalEligible,
        cappedAt: cappedEligibleAmount,
        creditBeforeCap,
        finalCredit,
      },
    },
  };
}

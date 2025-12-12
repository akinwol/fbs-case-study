/**
 * OFTTC (Ontario Fertility Treatment Tax Credit) Calculator
 *
 * Rules:
 * - Only eligible services count toward the credit
 * - Maximum eligible amount: $20,000
 * - Credit rate: 25% of eligible expenses
 * - Maximum credit: $5,000
 */

/** Generic line item for OFTTC calculation */
export interface OFTTCLineItem {
  description: string;
  amount: number;
  isEligible: boolean;
}

/**
 * Breakdown of eligible vs non-eligible expenses by category
 */
export interface CategoryBreakdown {
  /** Eligible expenses grouped by service description */
  eligible: Record<string, number>;
  /** Non-eligible expenses grouped by service description */
  nonEligible: Record<string, number>;
  /** Summary totals and calculations */
  summary: {
    /** Total eligible amount before cap */
    totalEligible: number;
    /** Eligible amount after applying $20,000 cap */
    cappedAt: number;
    /** Credit amount before applying $5,000 cap (25% of capped eligible) */
    creditBeforeCap: number;
    /** Final credit amount after all caps applied */
    finalCredit: number;
  };
}

/**
 * Result of OFTTC tax credit calculation
 */
export interface OFTTCCalculation {
  /** Total amount paid across all services (formatted as string) */
  totalPaid: string;
  /** Total eligible amount after $20,000 cap (formatted as string) */
  eligibleAmount: string;
  /** Final tax credit (25% of eligible, max $5,000) (formatted as string) */
  calculatedCredit: string;
  /** Detailed breakdown by category */
  categoryBreakdown: CategoryBreakdown;
}

/** Maximum eligible expenses that count toward the credit */
const MAX_ELIGIBLE_AMOUNT = 20000;
/** Tax credit rate (25%) */
const CREDIT_RATE = 0.25;
/** Maximum credit amount that can be claimed */
const MAX_CREDIT = 5000;

/**
 * Calculates Ontario Fertility Treatment Tax Credit (OFTTC) for a customer
 *
 * @param lineItems - Array of billing line items with service details
 * @returns Calculated tax credit with detailed breakdown
 *
 * @example
 * ```typescript
 * const lineItems = [
 *   { description: "IVF Treatment", amount: 15000, isEligible: true },
 *   { description: "Supplements", amount: 500, isEligible: false }
 * ];
 * const result = calculateOFTTC(lineItems);
 * console.log(result.calculatedCredit); // "3750.00" (25% of $15,000)
 * ```
 */
export function calculateOFTTC(lineItems: OFTTCLineItem[]): OFTTCCalculation {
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

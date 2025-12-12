/**
 * Unit tests for OFTTC (Ontario Fertility Treatment Tax Credit) Calculator
 */

import { describe, it, expect } from "vitest";
import { calculateOFTTC, OFTTCLineItem } from "./ofttc-calculator";

describe("calculateOFTTC", () => {
  describe("Basic calculations", () => {
    it("should calculate 25% credit for eligible expenses under cap", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment", amount: 10000, isEligible: true },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.totalPaid).toBe("10000.00");
      expect(result.eligibleAmount).toBe("10000.00");
      expect(result.calculatedCredit).toBe("2500.00"); // 25% of $10,000
    });

    it("should apply $20,000 cap on eligible amount", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment", amount: 25000, isEligible: true },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.totalPaid).toBe("25000.00");
      expect(result.eligibleAmount).toBe("20000.00"); // Capped at $20,000
      expect(result.calculatedCredit).toBe("5000.00"); // 25% of $20,000
    });

    it("should apply $5,000 cap on final credit", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment", amount: 30000, isEligible: true },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.eligibleAmount).toBe("20000.00"); // Eligible cap
      expect(result.calculatedCredit).toBe("5000.00"); // Max credit
    });
  });

  describe("Eligible vs Non-eligible expenses", () => {
    it("should only include eligible expenses in credit calculation", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment", amount: 8000, isEligible: true },
        { description: "Supplements", amount: 500, isEligible: false },
        { description: "Genetic Testing", amount: 1500, isEligible: false },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.totalPaid).toBe("10000.00"); // All expenses
      expect(result.eligibleAmount).toBe("8000.00"); // Only IVF
      expect(result.calculatedCredit).toBe("2000.00"); // 25% of $8,000
    });

    it("should return zero credit for no eligible expenses", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "Supplements", amount: 500, isEligible: false },
        { description: "Genetic Testing", amount: 1500, isEligible: false },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.totalPaid).toBe("2000.00");
      expect(result.eligibleAmount).toBe("0.00");
      expect(result.calculatedCredit).toBe("0.00");
    });
  });

  describe("Category breakdown", () => {
    it("should categorize eligible and non-eligible expenses", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment", amount: 12000, isEligible: true },
        { description: "IUI Treatment", amount: 3000, isEligible: true },
        { description: "Supplements", amount: 800, isEligible: false },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.categoryBreakdown.eligible["IVF Treatment"]).toBe(12000);
      expect(result.categoryBreakdown.eligible["IUI Treatment"]).toBe(3000);
      expect(result.categoryBreakdown.nonEligible["Supplements"]).toBe(800);
    });

    it("should aggregate multiple line items with same description", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment", amount: 5000, isEligible: true },
        { description: "IVF Treatment", amount: 7000, isEligible: true },
        { description: "Fertility Medications", amount: 1000, isEligible: true },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.categoryBreakdown.eligible["IVF Treatment"]).toBe(12000); // 5000 + 7000
      expect(result.categoryBreakdown.eligible["Fertility Medications"]).toBe(1000);
    });

    it("should provide accurate summary calculations", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF", amount: 15000, isEligible: true },
        { description: "Medications", amount: 3000, isEligible: true },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.categoryBreakdown.summary.totalEligible).toBe(18000);
      expect(result.categoryBreakdown.summary.cappedAt).toBe(18000);
      expect(result.categoryBreakdown.summary.creditBeforeCap).toBe(4500); // 25% of 18000
      expect(result.categoryBreakdown.summary.finalCredit).toBe(4500);
    });
  });

  describe("Edge cases", () => {
    it("should handle empty line items array", () => {
      const lineItems: OFTTCLineItem[] = [];

      const result = calculateOFTTC(lineItems);

      expect(result.totalPaid).toBe("0.00");
      expect(result.eligibleAmount).toBe("0.00");
      expect(result.calculatedCredit).toBe("0.00");
    });

    it("should handle exactly at cap values", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment", amount: 20000, isEligible: true },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.eligibleAmount).toBe("20000.00");
      expect(result.calculatedCredit).toBe("5000.00"); // 25% of $20,000 = $5,000
    });

    it("should handle decimal amounts correctly", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "Lab Tests", amount: 1234.56, isEligible: true },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.totalPaid).toBe("1234.56");
      expect(result.eligibleAmount).toBe("1234.56");
      expect(result.calculatedCredit).toBe("308.64"); // 25% of $1,234.56
    });
  });

  describe("Real-world scenarios", () => {
    it("should correctly calculate for typical IVF patient", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment", amount: 12000, isEligible: true },
        { description: "Fertility Medications", amount: 4500, isEligible: true },
        { description: "Lab Tests", amount: 1200, isEligible: true },
        { description: "Consultation", amount: 300, isEligible: true },
        { description: "Supplements", amount: 400, isEligible: false },
        { description: "Genetic Testing", amount: 2000, isEligible: false },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.totalPaid).toBe("20400.00");
      expect(result.eligibleAmount).toBe("18000.00"); // 12000 + 4500 + 1200 + 300
      expect(result.calculatedCredit).toBe("4500.00"); // 25% of $18,000
    });

    it("should correctly calculate for high-cost patient hitting caps", () => {
      const lineItems: OFTTCLineItem[] = [
        { description: "IVF Treatment - Cycle 1", amount: 12000, isEligible: true },
        { description: "IVF Treatment - Cycle 2", amount: 12000, isEligible: true },
        { description: "Medications", amount: 5000, isEligible: true },
      ];

      const result = calculateOFTTC(lineItems);

      expect(result.totalPaid).toBe("29000.00");
      expect(result.eligibleAmount).toBe("20000.00"); // Capped at $20,000
      expect(result.calculatedCredit).toBe("5000.00"); // Max credit
    });
  });
});

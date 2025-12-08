// emails/ofttc-notification.tsx
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Hr,
  Link,
  Tailwind,
} from "@react-email/components";
import * as React from "react";
import { appConfig } from "@/lib/config";

interface OFTTCEmailProps {
  patientName: string;
  taxYear: number;
  totalPaid: number;
  eligibleAmount: number;
  estimatedCredit: number;
  categoryBreakdown: Record<string, number>;
}

// Default props for preview
const defaultProps: OFTTCEmailProps = {
  patientName: "Jane Smith",
  taxYear: 2025,
  totalPaid: 18000,
  eligibleAmount: 16000,
  estimatedCredit: 4000,
  categoryBreakdown: {
    "IVF Treatment": 12000,
    "Fertility Medication": 2500,
    "Cycle Monitoring": 1500,
  },
};

export default function OFTTCNotificationEmail({
  patientName = defaultProps.patientName,
  taxYear = defaultProps.taxYear,
  totalPaid = defaultProps.totalPaid,
  eligibleAmount = defaultProps.eligibleAmount,
  estimatedCredit = defaultProps.estimatedCredit,
  categoryBreakdown = defaultProps.categoryBreakdown,
}: OFTTCEmailProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(amount);

  return (
    <Html>
      <Head />
      <Preview>
        Your {taxYear.toString()} Ontario Fertility Tax Credit Summary -{" "}
        {formatCurrency(estimatedCredit)} estimated credit
      </Preview>
      <Tailwind>
        <Body className="bg-gray-100 font-sans">
          <Container className="bg-white mx-auto max-w-[600px]">
            {/* Header */}
            <Section className="bg-blue-600 px-10 py-8 text-center">
              <Heading className="text-white text-2xl font-bold m-0 mb-2">
                Ontario Fertility Tax Credit Summary
              </Heading>
              <Text className="text-blue-200 text-base m-0">
                {taxYear} Tax Year
              </Text>
            </Section>

            {/* Greeting */}
            <Section className="px-10 py-8">
              <Text className="text-gray-700 text-base leading-relaxed m-0 mb-4">
                Dear {patientName},
              </Text>
              <Text className="text-gray-700 text-base leading-relaxed m-0">
                We&apos;re reaching out to help you with the{" "}
                <strong>Ontario Fertility Treatment Tax Credit (OFTTC)</strong>,
                a refundable tax credit for fertility-related expenses paid in{" "}
                {taxYear}.
              </Text>
            </Section>

            {/* Summary Box */}
            <Section className="bg-gray-100 px-10 py-6">
              <Heading className="text-blue-800 text-lg font-bold m-0 mb-4">
                Your Summary
              </Heading>
              <table className="w-full">
                <tbody>
                  <tr>
                    <td className="text-gray-500 text-sm py-1">
                      Total Payments:
                    </td>
                    <td className="text-gray-700 text-base font-bold text-right py-1">
                      {formatCurrency(totalPaid)}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-gray-500 text-sm py-1">
                      OFTTC Eligible Expenses:
                    </td>
                    <td className="text-blue-600 text-lg font-bold text-right py-1">
                      {formatCurrency(eligibleAmount)}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-gray-500 text-sm py-1">
                      Non-Eligible Expenses:
                    </td>
                    <td className="text-gray-700 text-base font-bold text-right py-1">
                      {formatCurrency(totalPaid - eligibleAmount)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </Section>

            {/* Credit Box */}
            <Section className="mx-10 my-5">
              <div className="bg-green-100 border-2 border-green-500 rounded-lg p-5 text-center">
                <Text className="text-green-800 text-sm m-0 mb-1">
                  Estimated Tax Credit
                </Text>
                <Text className="text-green-600 text-4xl font-bold m-0 mb-1">
                  {formatCurrency(estimatedCredit)}
                </Text>
                <Text className="text-green-800 text-xs m-0">
                  25% of eligible expenses (max $5,000)
                </Text>
              </div>
            </Section>

            {/* Category Breakdown */}
            <Section className="px-10 py-6">
              <Heading className="text-blue-800 text-lg font-bold m-0 mb-4">
                Eligible Expenses by Category
              </Heading>
              <table className="w-full">
                <tbody>
                  {Object.entries(categoryBreakdown).map(
                    ([category, amount]) => (
                      <tr key={category}>
                        <td className="text-gray-700 text-sm py-2 border-b border-gray-200">
                          {category}
                        </td>
                        <td className="text-gray-700 text-sm font-bold text-right py-2 border-b border-gray-200">
                          {formatCurrency(amount)}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </Section>

            <Hr className="border-gray-200 m-0" />

            {/* Disclaimer */}
            <Section className="bg-amber-50 border-l-4 border-amber-500 px-10 py-5">
              <Heading className="text-amber-800 text-sm font-bold m-0 mb-3">
                Important Information
              </Heading>
              <Text className="text-amber-800 text-xs leading-relaxed m-0 mb-1">
                • This summary is for informational purposes only and does not
                constitute tax advice.
              </Text>
              <Text className="text-amber-800 text-xs leading-relaxed m-0 mb-1">
                • Only expenses for services provided entirely in Canada are
                eligible.
              </Text>
              <Text className="text-amber-800 text-xs leading-relaxed m-0 mb-1">
                • Expenses reimbursed by insurance cannot be claimed.
              </Text>
              <Text className="text-amber-800 text-xs leading-relaxed m-0 mb-1">
                • You must also claim these expenses on the Ontario METC.
              </Text>
              <Text className="text-amber-800 text-xs leading-relaxed m-0">
                • Please keep all receipts for your records.
              </Text>
            </Section>

            {/* Link */}
            <Section className="px-10 py-6">
              <Text className="text-gray-700 text-base m-0">
                For official information, visit:{" "}
                <Link
                  href="https://www.ontario.ca/page/ontario-fertility-treatment-tax-credit"
                  className="text-blue-600 underline"
                >
                  Ontario.ca OFTTC Page
                </Link>
              </Text>
            </Section>

            {/* Footer */}
            <Section className="bg-gray-50 px-10 py-5 text-center">
              <Text className="text-gray-500 text-xs m-0">
                {appConfig.clinic.name}
                <br />
                Powered by {appConfig.billingService.name}
                <br />
                {appConfig.billingService.supportMessage}
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

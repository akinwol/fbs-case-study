"use client";

import { getTokenExpiryInfo } from "@/lib/utils/token-expiry";
import DownloadPDFButton from "./download-pdf-button";
import { appConfig } from "@/lib/config";

interface TaxReceiptViewProps {
  data: {
    name: string | null;
    email: string;
    customerId: string;
    taxYear: number;
    totalPaid: string | null;
    eligibleAmount: string | null;
    calculatedCredit: string | null;
    details: any;
    createdAt: Date;
  };
  token: string;
  expiresAt: Date;
}

export default function TaxReceiptView({
  data,
  token,
  expiresAt,
}: TaxReceiptViewProps) {
  const formatCurrency = (value: string | null) => {
    if (!value) return "$0.00";
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(parseFloat(value));
  };

  const expiryInfo = getTokenExpiryInfo(expiresAt);

  // Calculate non-eligible amount
  const totalPaid = parseFloat(data.totalPaid || "0");
  const eligibleAmount = parseFloat(data.eligibleAmount || "0");
  const nonEligible = totalPaid - eligibleAmount;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Expiry Warning */}
      {!expiryInfo.expired && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <p className="text-blue-800 text-sm font-medium">
            🔒 {expiryInfo.message}
          </p>
        </div>
      )}

      {/* Main Receipt Card */}
      <div
        id="tax-receipt-content"
        className="bg-white shadow-xl ring-1 ring-gray-900/5 rounded-lg overflow-hidden"
      >
        {/* Header */}
        <div className="bg-blue-600 px-10 py-8 text-center">
          <h1 className="text-white text-2xl font-bold mb-2">
            Ontario Fertility Tax Credit Summary
          </h1>
          <p className="text-blue-200 text-base">{data.taxYear} Tax Year</p>
        </div>

        {/* Greeting */}
        <div className="px-10 py-8">
          <p className="text-gray-700 text-base mb-4">
            Dear {data.name || "Valued Patient"},
          </p>
          <p className="text-gray-700 text-base">
            We&apos;re reaching out to help you with the{" "}
            <strong>Ontario Fertility Treatment Tax Credit (OFTTC)</strong>, a
            refundable tax credit for fertility-related expenses paid in{" "}
            {data.taxYear}.
          </p>
        </div>

        {/* Your Summary */}
        <div className="bg-gray-100 px-10 py-6">
          <h2 className="text-blue-800 text-lg font-bold mb-4">Your Summary</h2>
          <table className="w-full">
            <tbody>
              <tr>
                <td className="text-gray-500 text-sm py-1">Total Payments:</td>
                <td className="text-gray-700 text-base font-bold text-right py-1">
                  {formatCurrency(data.totalPaid)}
                </td>
              </tr>
              <tr>
                <td className="text-gray-500 text-sm py-1">
                  OFTTC Eligible Expenses:
                </td>
                <td className="text-blue-600 text-lg font-bold text-right py-1">
                  {formatCurrency(data.eligibleAmount)}
                </td>
              </tr>
              <tr>
                <td className="text-gray-500 text-sm py-1">
                  Non-Eligible Expenses:
                </td>
                <td className="text-gray-700 text-base font-bold text-right py-1">
                  {formatCurrency(String(nonEligible))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Estimated Tax Credit */}
        <div className="px-10 py-2">
          <div className="bg-green-100 border-2 border-green-500 rounded-lg p-5 text-center">
            <p className="text-green-800 text-sm mb-1">Estimated Tax Credit</p>
            <p className="text-green-600 text-3xl font-bold mb-1">
              {formatCurrency(data.calculatedCredit)}
            </p>
            <p className="text-green-800 text-xs">
              25% of eligible expenses (max $5,000)
            </p>
          </div>
        </div>

        {/* Eligible Expenses by Category */}
        {data.details && data.details.eligible && (
          <div className="px-10 py-6">
            <h2 className="text-blue-800 text-lg font-bold mb-4">
              Eligible Expenses by Category
            </h2>
            <table className="w-full">
              <tbody>
                {Object.entries(data.details.eligible).map(
                  ([category, amount]: [string, any]) => (
                    <tr key={category}>
                      <td className="text-gray-700 text-sm py-2 border-b border-gray-200">
                        {category}
                      </td>
                      <td className="text-gray-700 text-sm font-bold text-right py-2 border-b border-gray-200">
                        {formatCurrency(String(amount))}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Important Information */}
        <div
          className="bg-amber-50 border-l-4 border-amber-500 px-10 py-5 mt-8"
          style={{
            pageBreakInside: "avoid",
            breakInside: "avoid",
            pageBreakBefore: "auto",
          }}
        >
          <h3 className="text-amber-800 text-sm font-bold mb-3">
            Important Information
          </h3>
          <p className="text-amber-800 text-xs leading-relaxed mb-1">
            • This summary is for informational purposes only and does not
            constitute tax advice.
          </p>
          <p className="text-amber-800 text-xs leading-relaxed mb-1">
            • Only expenses for services provided entirely in Canada are
            eligible.
          </p>
          <p className="text-amber-800 text-xs leading-relaxed mb-1">
            • Expenses reimbursed by insurance cannot be claimed.
          </p>
          <p className="text-amber-800 text-xs leading-relaxed mb-1">
            • You must also claim these expenses on the Ontario METC.
          </p>
          <p className="text-amber-800 text-xs leading-relaxed">
            • Please keep all receipts for your records.
          </p>
        </div>

        {/* Ontario Link */}
        <div className="px-10 py-6">
          <p className="text-gray-700 text-base">
            For official information, visit:{" "}
            <a
              href="https://www.ontario.ca/page/ontario-fertility-treatment-tax-credit"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              Ontario.ca OFTTC Page
            </a>
          </p>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-10 py-5 text-center">
          <p className="text-gray-500 text-xs">
            {appConfig.clinic.name}
            <br />
            Powered by {appConfig.billingService.name}
            <br />
            {appConfig.billingService.supportMessage}
          </p>
        </div>
      </div>

      {/* Download Button - OUTSIDE the PDF content */}
      <div className="flex justify-center mt-8">
        <DownloadPDFButton
          data={data}
          token={token}
          patientName={data.name || "Patient"}
        />
      </div>
    </div>
  );
}

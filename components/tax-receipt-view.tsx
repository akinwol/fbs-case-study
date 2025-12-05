"use client";

import { getTokenExpiryInfo } from "@/lib/utils/token-expiry";
import DownloadPDFButton from "./download-pdf-button";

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

  return (
    <div className="max-w-4xl mx-auto">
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
          <h1 className="text-white text-3xl font-bold">
            OFTTC Tax Credit Summary
          </h1>
          <p className="text-blue-100 mt-2">Tax Year {data.taxYear}</p>
        </div>

        {/* Content */}
        <div className="px-10 py-8">
          {/* Patient Info */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Patient Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-6 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium text-gray-900">
                  {data.name || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium text-gray-900">{data.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Customer ID</p>
                <p className="font-mono text-sm text-gray-900">
                  {data.customerId}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tax Year</p>
                <p className="font-medium text-gray-900">{data.taxYear}</p>
              </div>
            </div>
          </div>

          {/* Summary Amounts */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-6 rounded-lg text-center">
                <p className="text-sm text-gray-600 mb-2">Total Paid</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(data.totalPaid)}
                </p>
              </div>
              <div className="bg-green-50 p-6 rounded-lg text-center">
                <p className="text-sm text-green-700 mb-2">Eligible Amount</p>
                <p className="text-2xl font-bold text-green-800">
                  {formatCurrency(data.eligibleAmount)}
                </p>
              </div>
              <div className="bg-blue-50 p-6 rounded-lg text-center">
                <p className="text-sm text-blue-700 mb-2">
                  Calculated Credit (25%)
                </p>
                <p className="text-2xl font-bold text-blue-800">
                  {formatCurrency(data.calculatedCredit)}
                </p>
              </div>
            </div>
          </div>

          {/* Category Breakdown */}
          {data.details && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Category Breakdown
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Eligible Services */}
                <div className="bg-green-50 p-6 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-4">
                    Eligible Services
                  </h3>
                  {data.details.eligible &&
                  Object.keys(data.details.eligible).length > 0 ? (
                    <ul className="space-y-2">
                      {Object.entries(data.details.eligible).map(
                        ([service, amount]: [string, any]) => (
                          <li
                            key={service}
                            className="flex justify-between items-center"
                          >
                            <span className="text-gray-700">{service}</span>
                            <span className="font-medium text-gray-900">
                              {formatCurrency(String(amount))}
                            </span>
                          </li>
                        )
                      )}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-600">
                      No eligible services
                    </p>
                  )}
                </div>

                {/* Non-Eligible Services */}
                <div className="bg-red-50 p-6 rounded-lg">
                  <h3 className="font-semibold text-red-900 mb-4">
                    Non-Eligible Services
                  </h3>
                  {data.details.nonEligible &&
                  Object.keys(data.details.nonEligible).length > 0 ? (
                    <ul className="space-y-2">
                      {Object.entries(data.details.nonEligible).map(
                        ([service, amount]: [string, any]) => (
                          <li
                            key={service}
                            className="flex justify-between items-center"
                          >
                            <span className="text-gray-700">{service}</span>
                            <span className="font-medium text-gray-900">
                              {formatCurrency(String(amount))}
                            </span>
                          </li>
                        )
                      )}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-600">
                      No non-eligible services
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Download Button */}
          <div className="flex justify-center mt-8">
            <DownloadPDFButton
              data={data}
              token={token}
              patientName={data.name || "Patient"}
            />
          </div>
        </div>

        {/* What is OFTTC Section */}
        <div className="bg-gray-50 px-10 py-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            What is the OFTTC?
          </h3>
          <p className="text-gray-700 text-sm mb-2">
            The Ontario Fertility Treatment Tax Credit is a refundable tax
            credit that provides 25% back on eligible fertility expenses, up to
            $5,000 per year.
          </p>
          <a
            href="https://www.ontario.ca/page/ontario-fertility-treatment-tax-credit"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 text-sm underline hover:text-blue-800"
          >
            Learn more on Ontario.ca →
          </a>
        </div>

        {/* Security Note */}
        <div className="px-10 py-6 border-t border-gray-200">
          <p className="text-gray-500 text-xs">
            <strong>Security Note:</strong> This is a secure, time-limited link
            to view your tax credit information. For your privacy, this link
            will expire {expiryInfo.message.toLowerCase()}.
          </p>
        </div>

        {/* Footer */}
        <div className="bg-gray-100 px-10 py-5 text-center">
          <p className="text-gray-500 text-xs">
            Fertility Billing Services
            <br />
            Questions? Contact our billing department.
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";

interface TaxCalcDetailsRowProps {
  calculation: any;
}

export default function TaxCalcDetailsRow({
  calculation,
}: TaxCalcDetailsRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Format currency
  const formatCurrency = (value: string | null | number) => {
    if (!value) return "-";
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(typeof value === "string" ? parseFloat(value) : value);
  };

  // Time ago utility
  const timeAgo = (date: Date | null) => {
    if (!date) return "-";
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";

    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";

    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";

    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";

    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";

    return Math.floor(seconds) + " seconds ago";
  };

  // Get email status badge
  const getEmailStatusBadge = (status: string | null) => {
    if (!status) {
      return (
        <span className="px-2 py-1 text-xs rounded-md bg-gray-100 text-gray-600">
          Not Set Up
        </span>
      );
    }

    const statusConfig = {
      pending: { bg: "bg-yellow-100", text: "text-yellow-700", label: "Pending" },
      sent: { bg: "bg-green-100", text: "text-green-700", label: "Sent" },
      failed: { bg: "bg-red-100", text: "text-red-700", label: "Failed" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

    return (
      <span className={`px-2 py-1 text-xs rounded-md ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  return (
    <>
      <tr className="hover:bg-white/20 transition-colors">
        <td className="py-3 px-4 text-sm text-gray-900">
          {calculation.name || "-"}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600">{calculation.email}</td>
        <td className="py-3 px-4 text-sm font-mono text-gray-600">
          {calculation.customerId.slice(0, 12)}...
        </td>
        <td className="py-3 px-4 text-sm text-gray-900">
          {calculation.taxYear}
        </td>
        <td className="py-3 px-4 text-sm text-gray-900">
          {formatCurrency(calculation.totalPaid)}
        </td>
        <td className="py-3 px-4 text-sm text-green-700 font-medium">
          {formatCurrency(calculation.eligibleAmount)}
        </td>
        <td className="py-3 px-4 text-sm text-blue-700 font-bold">
          {formatCurrency(calculation.calculatedCredit)}
        </td>
        <td className="py-3 px-4 text-sm">
          <Link
            href={`/calculations?jobId=${calculation.jobId}`}
            className="font-mono text-blue-600 hover:text-blue-800 underline"
          >
            {calculation.jobId.slice(0, 8)}...
          </Link>
        </td>
        <td className="py-3 px-4 text-sm">
          {getEmailStatusBadge(calculation.emailStatus)}
        </td>
        <td className="py-3 px-4 text-sm text-gray-500">
          {timeAgo(calculation.createdAt)}
        </td>
        <td className="py-3 px-4 text-sm">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="px-3 py-1 text-xs rounded-md font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700"
          >
            {isExpanded ? "Hide" : "Details"}
          </button>
        </td>
      </tr>

      {isExpanded && (
        <tr>
          <td colSpan={11} className="bg-gray-50/50 px-4 py-4">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Category Breakdown</h3>

              {calculation.details && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Eligible Services */}
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-medium text-green-900 mb-2">
                      Eligible Services
                    </h4>
                    {calculation.details.eligible && Object.keys(calculation.details.eligible).length > 0 ? (
                      <ul className="space-y-1">
                        {Object.entries(calculation.details.eligible).map(
                          ([service, amount]) => (
                            <li
                              key={service}
                              className="flex justify-between text-sm"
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
                      <p className="text-sm text-gray-600">No eligible services</p>
                    )}
                  </div>

                  {/* Non-Eligible Services */}
                  <div className="bg-red-50 p-4 rounded-lg">
                    <h4 className="font-medium text-red-900 mb-2">
                      Non-Eligible Services
                    </h4>
                    {calculation.details.nonEligible && Object.keys(calculation.details.nonEligible).length > 0 ? (
                      <ul className="space-y-1">
                        {Object.entries(calculation.details.nonEligible).map(
                          ([service, amount]) => (
                            <li
                              key={service}
                              className="flex justify-between text-sm"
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
                      <p className="text-sm text-gray-600">No non-eligible services</p>
                    )}
                  </div>
                </div>
              )}

              {/* Summary */}
              {calculation.details?.summary && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Summary</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Total Eligible:</span>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(
                          String(calculation.details.summary.totalEligible)
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Capped At:</span>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(
                          String(calculation.details.summary.cappedAt)
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Credit Before Cap:</span>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(
                          String(calculation.details.summary.creditBeforeCap)
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Final Credit:</span>
                      <p className="font-bold text-blue-700">
                        {formatCurrency(
                          String(calculation.details.summary.finalCredit)
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

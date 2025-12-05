"use client";

import { useState } from "react";
import { retryFailedEmail } from "@/app/actions/emails";
import { toast } from "sonner";

interface EmailRowProps {
  email: any;
}

export default function EmailRow({ email }: EmailRowProps) {
  const [isRetrying, setIsRetrying] = useState(false);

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
    const seconds = Math.floor(
      (new Date().getTime() - new Date(date).getTime()) / 1000
    );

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

  // Get status badge
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: {
        bg: "bg-yellow-100",
        text: "text-yellow-700",
        label: "Pending",
      },
      sent: { bg: "bg-green-100", text: "text-green-700", label: "Sent" },
      failed: { bg: "bg-red-100", text: "text-red-700", label: "Failed" },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

    return (
      <span className={`px-2 py-1 text-xs rounded-md ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const handleRetry = async () => {
    setIsRetrying(true);
    const result = await retryFailedEmail(email.id);

    if (result.success) {
      toast.success("Email sent successfully!", {
        description: `Sent to ${email.recipientEmail}`,
      });
    } else {
      toast.error("Failed to send email", {
        description: result.error || "An unknown error occurred",
      });
    }
    setIsRetrying(false);
  };

  return (
    <tr className="hover:bg-white/20 transition-colors">
      <td className="py-3 px-4 text-sm text-gray-900">
        {email.recipientName || "-"}
      </td>
      <td className="py-3 px-4 text-sm text-gray-600">
        {email.recipientEmail}
      </td>
      <td className="py-3 px-4 text-sm font-mono text-gray-600">
        {email.customerId?.slice(0, 12)}...
      </td>
      <td className="py-3 px-4 text-sm text-gray-900">{email.taxYear}</td>
      <td className="py-3 px-4 text-sm text-blue-700 font-bold">
        {formatCurrency(email.calculatedCredit)}
      </td>
      <td className="py-3 px-4 text-sm">
        <div className="flex flex-col gap-1">
          {getStatusBadge(email.status)}
          {email.status === "failed" && email.errorMessage && (
            <span className="text-xs text-red-600" title={email.errorMessage}>
              {email.errorMessage.slice(0, 30)}
              {email.errorMessage.length > 30 && "..."}
            </span>
          )}
        </div>
      </td>
      <td className="py-3 px-4 text-sm text-gray-500">
        {email.sentAt ? timeAgo(email.sentAt) : "-"}
      </td>
      <td className="py-3 px-4 text-sm text-gray-500">
        {timeAgo(email.createdAt)}
      </td>
      <td className="py-3 px-4 text-sm">
        {email.status === "failed" && (
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            className={`
              px-3 py-1 text-xs rounded-md font-medium transition-all
              ${
                isRetrying
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-orange-600 text-white hover:bg-orange-700"
              }
            `}
          >
            {isRetrying ? "Retrying..." : "Retry"}
          </button>
        )}
      </td>
    </tr>
  );
}

import { validateToken } from "@/lib/secure-tokens";
import { notFound } from "next/navigation";
import TaxReceiptView from "@/components/tax-receipt-view";
import RequestNewLink from "@/components/request-new-link";

interface TaxReceiptPageProps {
  params: Promise<{ token: string }>;
}

export default async function TaxReceiptPage({ params }: TaxReceiptPageProps) {
  const { token } = await params;
  const validation = await validateToken(token);

  console.log("Token validation result:", validation);

  // Invalid token - show 404
  if (!validation.valid && validation.reason === "invalid") {
    notFound();
  }

  // Expired token - show request new link form
  if (!validation.valid && validation.reason === "expired" && validation.data) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full p-8 rounded-lg shadow-xl ring-1 ring-gray-900/5">
          <div className="text-center mb-6">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Link Expired
            </h1>
            <p className="text-gray-600 mb-6">
              This secure link has expired for your protection. Request a new
              link to view your tax receipt.
            </p>
          </div>

          <RequestNewLink
            email={validation.data.email}
            oldToken={token}
            patientName={validation.data.name || ""}
          />
        </div>
      </main>
    );
  }

  // Revoked token
  if (!validation.valid && validation.reason === "revoked") {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full p-8 rounded-lg shadow-xl ring-1 ring-gray-900/5 text-center">
          <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-yellow-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Link No Longer Valid
          </h1>
          <p className="text-gray-600">
            This link has been replaced by a newer one. Please check your email
            for the latest link.
          </p>
        </div>
      </main>
    );
  }

  // Valid token - show tax receipt
  if (validation.valid && validation.data) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
        <TaxReceiptView
          data={validation.data}
          token={token}
          expiresAt={validation.data.expiresAt}
        />
      </main>
    );
  }

  // Fallback
  notFound();
}

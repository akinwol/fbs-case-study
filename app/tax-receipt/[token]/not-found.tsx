export default function NotFound() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full p-8 rounded-lg shadow-xl ring-1 ring-gray-900/5 text-center">
        <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Invalid Link
        </h1>
        <p className="text-gray-600 mb-6">
          This link is not valid. Please check your email for the correct link or contact our billing department for assistance.
        </p>
        <div className="text-sm text-gray-500">
          <p className="font-semibold mb-1">Need help?</p>
          <p>Contact our billing department for a new link to your tax receipt.</p>
        </div>
      </div>
    </main>
  );
}

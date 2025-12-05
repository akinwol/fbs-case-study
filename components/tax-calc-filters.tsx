"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function TaxCalcFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const jobId = searchParams.get("jobId");
  const search = searchParams.get("search");

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput) {
        updateParam("search", searchInput);
      } else if (search) {
        // Clear search param if input is empty
        updateParam("search", null);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    // Reset to page 1 when filters change
    params.delete("page");

    router.push(`/calculations?${params.toString()}`);
  };

  const clearAllFilters = () => {
    router.push("/calculations");
    setSearchInput("");
  };

  const hasFilters = jobId || search;

  return (
    <div className="mb-6 space-y-4">
      {/* Search Input */}
      <div className="flex gap-4 items-center">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by name, email, or customer ID..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {hasFilters && (
          <button
            onClick={clearAllFilters}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Clear All Filters
          </button>
        )}
      </div>

      {/* Active Filters */}
      {hasFilters && (
        <div className="flex gap-2 items-center">
          <span className="text-sm text-gray-600">Active filters:</span>

          {jobId && (
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
              <span>Job: {jobId.slice(0, 8)}...</span>
              <button
                onClick={() => updateParam("jobId", null)}
                className="hover:text-blue-900"
              >
                ✕
              </button>
            </div>
          )}

          {search && (
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
              <span>Search: &quot;{search}&quot;</span>
              <button
                onClick={() => {
                  updateParam("search", null);
                  setSearchInput("");
                }}
                className="hover:text-green-900"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

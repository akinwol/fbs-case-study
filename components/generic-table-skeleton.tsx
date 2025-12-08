interface GenericTableSkeletonProps {
  rows?: number;
  columns?: number;
  showHeader?: boolean;
}

export function GenericTableSkeleton({
  rows = 10,
  columns = 11,
  showHeader = true,
}: GenericTableSkeletonProps) {
  return (
    <div className="w-full mx-auto p-8 bg-white/30 shadow-xl ring-1 ring-gray-900/5 rounded-lg backdrop-blur-lg">
      {/* Header Section Skeleton */}
      {showHeader && (
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="h-7 w-48 bg-gray-200 rounded animate-pulse mb-2" />
            <div className="h-4 w-64 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-900/10">
              {Array.from({ length: columns }).map((_, index) => (
                <th key={index} className="py-3 px-4 text-left">
                  <div className="h-5 w-20 bg-gray-200 rounded animate-pulse" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-900/5">
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {Array.from({ length: columns }).map((_, colIndex) => (
                  <td key={colIndex} className="py-3 px-4">
                    <div
                      className={`h-5 bg-gray-200 rounded animate-pulse ${
                        // Vary widths for more natural look
                        colIndex % 3 === 0
                          ? "w-32"
                          : colIndex % 3 === 1
                            ? "w-24"
                            : "w-20"
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

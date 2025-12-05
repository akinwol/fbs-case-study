'use client';

import { useTransition, useState } from 'react';
import { createJob } from '@/app/actions/jobs';

export function CreateJobButton() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleCreateJob = () => {
    setMessage(null);
    startTransition(async () => {
      const result = await createJob(2025);

      if (result.success && result.job) {
        setMessage({
          type: 'success',
          text: `Job created successfully! Job ID: ${result.job.id}`,
        });
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Failed to create job',
        });
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={handleCreateJob}
        disabled={isPending}
        className={`
          px-6 py-3 rounded-lg font-medium transition-all
          ${
            isPending
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
          }
        `}
      >
        {isPending ? 'Creating Job...' : 'Create OFTTC Job'}
      </button>

      {message && (
        <div
          className={`
            p-4 rounded-lg text-sm
            ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }
          `}
        >
          {message.text}
        </div>
      )}
    </div>
  );
}

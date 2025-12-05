'use client';

import { useTransition } from 'react';
import { createJob } from '@/app/actions/jobs';
import { toast } from 'sonner';

export function CreateJobButton() {
  const [isPending, startTransition] = useTransition();

  const handleCreateJob = () => {
    startTransition(async () => {
      const result = await createJob(2025);

      if (result.success && result.job) {
        toast.success('Job created successfully!', {
          description: `Job ID: ${result.job.id.slice(0, 8)}...`,
        });
      } else {
        toast.error('Failed to create job', {
          description: result.error || 'An unknown error occurred',
        });
      }
    });
  };

  return (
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
  );
}

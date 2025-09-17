import { useState, useEffect } from 'react';
import useSWR from 'swr';
import JobCard from './JobCard';

const fetcher = url => fetch(url).then(res => res.json());

export default function JobList({ filters, initialJobs }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [page, setPage] = useState(1);
  
  const params = new URLSearchParams({
    page: page,
    limit: 20,
    ...filters
  });
  
  const { data, error } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/jobs?${params}`,
    fetcher,
    { revalidateOnFocus: false }
  );
  
  useEffect(() => {
    if (data) {
      setJobs(data.jobs);
    }
  }, [data]);
  
  useEffect(() => {
    // Reset to page 1 when filters change
    setPage(1);
  }, [filters]);
  
  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Failed to load jobs. Please try again later.</p>
      </div>
    );
  }
  
  if (!data && !jobs.length) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading jobs...</p>
      </div>
    );
  }
  
  return (
    <div className="mt-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {jobs.map(job => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
      
      {jobs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No jobs found matching your criteria.</p>
        </div>
      )}
      
      {data && data.pagination && data.pagination.pages > 1 && (
        <div className="flex justify-center mt-8">
          <nav className="flex items-center space-x-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50"
            >
              Previous
            </button>
            
            {Array.from({ length: Math.min(5, data.pagination.pages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`px-3 py-1 rounded ${
                    page === pageNum
                      ? 'bg-blue-600 text-white'
                      : 'border border-gray-300'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            <button
              onClick={() => setPage(p => Math.min(data.pagination.pages, p + 1))}
              disabled={page === data.pagination.pages}
              className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50"
            >
              Next
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
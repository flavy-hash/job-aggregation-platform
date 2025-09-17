import { useState } from 'react';

export default function JobCard({ job }) {
  const [showDescription, setShowDescription] = useState(false);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getSourceColor = (source) => {
    switch (source?.toLowerCase()) {
      case 'linkedin':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ajira portal':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  const getSourceIcon = (source) => {
    switch (source?.toLowerCase()) {
      case 'linkedin':
        return '💼';
      case 'ajira portal':
        return '🌍';
      default:
        return '🔗';
    }
  };

  return (
    <div className="card p-6 hover:scale-[1.02] transition-all duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
            {job.title}
          </h3>
          <p className="text-lg font-semibold text-blue-600 mb-1">{job.company}</p>
          <div className="flex items-center text-gray-600 text-sm">
            <span className="mr-4 flex items-center">
              📍 <span className="ml-1">{job.location}</span>
            </span>
            <span className="flex items-center">
              📅 <span className="ml-1">Posted {formatDate(job.posted_date)}</span>
            </span>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center ${getSourceColor(job.source_name)}`}>
          <span className="mr-1">{getSourceIcon(job.source_name)}</span>
          {job.source_name}
        </div>
      </div>

      {showDescription && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500">
          <p className="text-gray-700 mb-4 leading-relaxed">{job.description}</p>
          {job.requirements && (
            <div>
              <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                ⚡ <span className="ml-2">Requirements:</span>
              </h4>
              <p className="text-gray-600 bg-white p-3 rounded-lg">{job.requirements}</p>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between items-center pt-4 border-t border-gray-100">
        <button
          onClick={() => setShowDescription(!showDescription)}
          className="btn btn-secondary text-sm px-4 py-2 flex items-center"
        >
          {showDescription ? (
            <>
              👁️‍🗨️ <span className="ml-2">Hide Details</span>
            </>
          ) : (
            <>
              👁️ <span className="ml-2">Show Details</span>
            </>
          )}
        </button>
        
        <a
          href={job.application_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary flex items-center"
        >
          🚀 <span className="ml-2">Apply Now</span>
        </a>
      </div>

      {/* Closing date indicator */}
      <div className="mt-3 text-xs text-gray-500 flex justify-end">
        ⏰ Closes: {formatDate(job.closing_date)}
      </div>
    </div>
  );
}
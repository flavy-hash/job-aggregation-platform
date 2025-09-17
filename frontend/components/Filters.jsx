import { useState } from 'react';

export default function Filters({ filters, onFilterChange }) {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({
      ...filters,
      [name]: value,
      page: 1 // Reset to first page when filters change
    });
  };
  
  const clearFilters = () => {
    onFilterChange({
      title: '',
      company: '',
      location: '',
      source: '',
      page: 1
    });
  };

  return (
    <div className="card p-8 mb-8 fade-in-up" style={{ animationDelay: '0.4s' }}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          🔍 <span className="ml-2">Search Filters</span>
        </h2>
        <button
          onClick={clearFilters}
          className="btn btn-secondary text-sm px-4 py-2"
        >
          ✨ Clear All
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="space-y-2">
          <label htmlFor="title" className="flex items-center text-sm font-semibold text-gray-700">
            💼 <span className="ml-2">Job Title</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={filters.title}
            onChange={handleInputChange}
            placeholder="e.g. Software Developer"
            className="input"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="company" className="flex items-center text-sm font-semibold text-gray-700">
            🏢 <span className="ml-2">Company</span>
          </label>
          <input
            type="text"
            id="company"
            name="company"
            value={filters.company}
            onChange={handleInputChange}
            placeholder="e.g. Google"
            className="input"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="location" className="flex items-center text-sm font-semibold text-gray-700">
            📍 <span className="ml-2">Location</span>
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={filters.location}
            onChange={handleInputChange}
            placeholder="e.g. Dar es Salaam"
            className="input"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="source" className="flex items-center text-sm font-semibold text-gray-700">
            🌐 <span className="ml-2">Source</span>
          </label>
          <select
            id="source"
            name="source"
            value={filters.source}
            onChange={handleInputChange}
            className="select"
          >
            <option value="">All Sources</option>
            <option value="linkedin">LinkedIn</option>
            <option value="ajira">Ajira Portal</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
    </div>
  );
}
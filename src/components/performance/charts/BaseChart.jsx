import React from 'react';
import { ResponsiveContainer } from 'recharts';

// Base chart wrapper component
const BaseChart = ({ 
  title, 
  description, 
  children, 
  config = {}, 
  className = "",
  actions = null,
  loading = false,
  error = null
}) => {
  const {
    height = 300,
    showTitle = true,
    showDescription = true,
    backgroundColor = 'white',
    borderColor = '#e5e7eb',
    padding = 'p-6'
  } = config;

  if (loading) {
    return (
      <div className={`bg-${backgroundColor} border border-${borderColor} rounded-lg ${padding} ${className}`}>
        <div className="flex items-center justify-center" style={{ height: `${height}px` }}>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-gray-600">Loading chart...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-${backgroundColor} border border-red-200 rounded-lg ${padding} ${className}`}>
        <div className="flex items-center justify-center" style={{ height: `${height}px` }}>
          <div className="text-center">
            <div className="text-red-500 mb-2">⚠️</div>
            <p className="text-red-600 font-medium">Error loading chart</p>
            <p className="text-red-500 text-sm">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-${backgroundColor} border border-${borderColor} rounded-lg ${padding} ${className}`}>
      {/* Header */}
      {(showTitle || showDescription || actions) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {showTitle && title && (
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            )}
            {showDescription && description && (
              <p className="text-sm text-gray-600 mt-1">{description}</p>
            )}
          </div>
          {actions && (
            <div className="flex items-center space-x-2">
              {actions}
            </div>
          )}
        </div>
      )}

      {/* Chart Content */}
      <div style={{ height: `${height}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BaseChart;

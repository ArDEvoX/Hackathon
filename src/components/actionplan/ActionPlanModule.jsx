import React from 'react';
import { CheckSquare, Target, Clock } from 'lucide-react';

const ActionPlanModule = ({ client }) => {
  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
            <CheckSquare className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Action Plan Module</h1>
            <p className="text-gray-600">
              Task management and action plans - {client?.name}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-12 text-gray-500">
          <CheckSquare className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Action Plan Module</h3>
          <p className="text-gray-500 mb-4">
            This feature will be available soon
          </p>
          <div className="text-sm text-gray-400 space-y-1">
            <p>• Kanban task manager</p>
            <p>• Automatic progress monitoring</p>
            <p>• AI suggestions for blocked tasks</p>
            <p>• PDF/Excel/PowerPoint export</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActionPlanModule;

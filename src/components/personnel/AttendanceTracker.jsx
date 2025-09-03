import React from 'react';
import { UserCheck, Users, Clock } from 'lucide-react';

const AttendanceTracker = ({ client, data, onUpdate }) => {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Attendance Tracking</h2>
          <p className="text-sm text-gray-600 mt-1">
            Team attendance and absence management
          </p>
        </div>
      </div>

      <div className="text-center py-12 text-gray-500">
        <UserCheck className="mx-auto h-16 w-16 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Attendance Tracking</h3>
        <p className="text-gray-500 mb-4">
          This feature will be available soon
        </p>
        <div className="text-sm text-gray-400">
          <p>• Automatic check-in/check-out</p>
          <p>• Work hours tracking</p>
          <p>• Attendance reports</p>
        </div>
      </div>
    </div>
  );
};

export default AttendanceTracker;

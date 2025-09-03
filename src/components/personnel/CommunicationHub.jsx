import React from 'react';
import { MessageSquare, Bell, Users } from 'lucide-react';

const CommunicationHub = ({ client, data, onUpdate }) => {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Communication Hub</h2>
          <p className="text-sm text-gray-600 mt-1">
            Announcements and internal communications
          </p>
        </div>
      </div>

      <div className="text-center py-12 text-gray-500">
        <MessageSquare className="mx-auto h-16 w-16 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Communication Hub</h3>
        <p className="text-gray-500 mb-4">
          This feature will be available soon
        </p>
        <div className="text-sm text-gray-400">
          <p>• Important announcements</p>
          <p>• Push notifications</p>
          <p>• Team messages</p>
        </div>
      </div>
    </div>
  );
};

export default CommunicationHub;

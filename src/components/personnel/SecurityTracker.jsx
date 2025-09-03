import React, { useState, useEffect } from 'react';
import { Shield, Calendar, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

const SecurityTracker = ({ client, data, onUpdate }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [securityData, setSecurityData] = useState(data?.security || {});

  // Get current month key (YYYY-MM format)
  const getMonthKey = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };

  // Get current month data
  const currentMonthKey = getMonthKey(currentMonth);
  const currentMonthData = securityData[currentMonthKey] || {};

  // Update security data
  const updateSecurityData = (newData) => {
    const updatedData = {
      ...securityData,
      [currentMonthKey]: newData
    };
    setSecurityData(updatedData);
    onUpdate('personnel', {
      ...data,
      security: updatedData
    });
  };

  // Toggle day status (null -> green -> red -> null)
  const toggleDayStatus = (day) => {
    const currentStatus = currentMonthData[day];
    let newStatus;
    
    if (!currentStatus) {
      newStatus = 'green';
    } else if (currentStatus === 'green') {
      newStatus = 'red';
    } else {
      newStatus = null;
    }

    const updatedMonthData = {
      ...currentMonthData,
      [day]: newStatus
    };

    // Remove null values to keep data clean
    if (newStatus === null) {
      delete updatedMonthData[day];
    }

    updateSecurityData(updatedMonthData);
  };

  // Navigate months
  const navigateMonth = (direction) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentMonth(newDate);
  };

  // Calculate statistics
  const calculateStats = () => {
    const days = Object.values(currentMonthData);
    const greenDays = days.filter(status => status === 'green').length;
    const redDays = days.filter(status => status === 'red').length;
    const totalTracked = greenDays + redDays;
    const greenPercentage = totalTracked > 0 ? Math.round((greenDays / totalTracked) * 100) : 0;

    return { greenDays, redDays, totalTracked, greenPercentage };
  };

  const stats = calculateStats();

  // Get day cell styling
  const getDayCellStyle = (day) => {
    const status = currentMonthData[day];
    const baseStyle = "w-10 h-10 rounded-lg border-2 flex items-center justify-center text-sm font-medium cursor-pointer transition-all duration-200 hover:scale-105";
    
    switch (status) {
      case 'green':
        return `${baseStyle} bg-green-100 border-green-300 text-green-800 hover:bg-green-200`;
      case 'red':
        return `${baseStyle} bg-red-100 border-red-300 text-red-800 hover:bg-red-200`;
      default:
        return `${baseStyle} bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100`;
    }
  };

  // Get status tooltip
  const getStatusTooltip = (day) => {
    const status = currentMonthData[day];
    const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    switch (status) {
      case 'green':
        return `${monthName} ${day}: Secure/Good`;
      case 'red':
        return `${monthName} ${day}: Security Concern`;
      default:
        return `${monthName} ${day}: No data - Click to set status`;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
            <Shield className="text-white" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Security Tracker</h2>
            <p className="text-gray-600">Daily security status monitoring - {client?.name}</p>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ←
          </button>
          <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg">
            <Calendar size={16} className="text-gray-600" />
            <span className="font-medium text-gray-900">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
          </div>
          <button
            onClick={() => navigateMonth(1)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            →
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="text-green-600" size={20} />
            <div>
              <p className="text-sm text-green-600 font-medium">Secure Days</p>
              <p className="text-2xl font-bold text-green-800">{stats.greenDays}</p>
            </div>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="text-red-600" size={20} />
            <div>
              <p className="text-sm text-red-600 font-medium">Concern Days</p>
              <p className="text-2xl font-bold text-red-800">{stats.redDays}</p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <TrendingUp className="text-blue-600" size={20} />
            <div>
              <p className="text-sm text-blue-600 font-medium">Security Score</p>
              <p className="text-2xl font-bold text-blue-800">{stats.greenPercentage}%</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Calendar className="text-gray-600" size={20} />
            <div>
              <p className="text-sm text-gray-600 font-medium">Days Tracked</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalTracked}/31</p>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 py-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-100 border-2 border-green-300 rounded"></div>
          <span className="text-sm text-gray-700">Secure/Good</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-100 border-2 border-red-300 rounded"></div>
          <span className="text-sm text-gray-700">Security Concern</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-50 border-2 border-gray-200 rounded"></div>
          <span className="text-sm text-gray-700">No Data</span>
        </div>
      </div>

      {/* 31-Day Grid */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Daily Security Status</h3>
        <div className="grid grid-cols-7 gap-3">
          {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
            <div
              key={day}
              className={getDayCellStyle(day)}
              onClick={() => toggleDayStatus(day)}
              title={getStatusTooltip(day)}
            >
              {day}
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-4 text-center">
          Click any day to cycle through: No Data → Secure → Concern → No Data
        </p>
      </div>

      {/* Export Section */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-gray-900">Security Report</h4>
            <p className="text-sm text-gray-600">
              Export security data for {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button
            onClick={() => {
              const reportData = {
                month: currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                client: client?.name,
                stats,
                dailyData: currentMonthData
              };
              console.log('Security Report:', reportData);
              // TODO: Implement actual export functionality
            }}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            Export Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default SecurityTracker;

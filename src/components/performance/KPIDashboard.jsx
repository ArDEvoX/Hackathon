import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Target, AlertTriangle, Plus, Bot, Sparkles } from 'lucide-react';
import { useAI } from '../../contexts/AIContext';

const KPIDashboard = ({ client, data, onUpdate }) => {
  const { analyzeData, isInitialized, generateSuggestions } = useAI();
  const [kpis, setKpis] = useState(data?.kpis || []);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [insights, setInsights] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Sample data for demonstration
  const sampleKPIs = [
    {
      id: 'productivity',
      name: 'Productivity',
      value: 87,
      target: 90,
      unit: '%',
      trend: 'up',
      change: 5.2,
      category: 'Performance',
      data: [
        { period: 'Jan', value: 82 },
        { period: 'Feb', value: 85 },
        { period: 'Mar', value: 83 },
        { period: 'Apr', value: 87 },
        { period: 'May', value: 87 }
      ]
    },
    {
      id: 'quality',
      name: 'Quality',
      value: 94,
      target: 95,
      unit: '%',
      trend: 'up',
      change: 2.1,
      category: 'Quality',
      data: [
        { period: 'Jan', value: 92 },
        { period: 'Feb', value: 93 },
        { period: 'Mar', value: 91 },
        { period: 'Apr', value: 94 },
        { period: 'May', value: 94 }
      ]
    },
    {
      id: 'satisfaction',
      name: 'Customer Satisfaction',
      value: 4.2,
      target: 4.5,
      unit: '/5',
      trend: 'down',
      change: -0.3,
      category: 'Customer',
      data: [
        { period: 'Jan', value: 4.5 },
        { period: 'Feb', value: 4.3 },
        { period: 'Mar', value: 4.4 },
        { period: 'Apr', value: 4.2 },
        { period: 'May', value: 4.2 }
      ]
    },
    {
      id: 'efficiency',
      name: 'Efficiency',
      value: 78,
      target: 85,
      unit: '%',
      trend: 'up',
      change: 8.7,
      category: 'Performance',
      data: [
        { period: 'Jan', value: 72 },
        { period: 'Feb', value: 74 },
        { period: 'Mar', value: 76 },
        { period: 'Apr', value: 78 },
        { period: 'May', value: 78 }
      ]
    }
  ];

  useEffect(() => {
    if (kpis.length === 0) {
      setKpis(sampleKPIs);
      onUpdate('performance', { ...data, kpis: sampleKPIs });
    }
  }, []);

  useEffect(() => {
    if (isInitialized && kpis.length > 0) {
      generateSuggestions(kpis);
    }
  }, [kpis, isInitialized]);

  const analyzeKPIs = async () => {
    if (!isInitialized) return;

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeData(kpis, 'KPI Dashboard - Performance Analysis');
      setInsights([{
        id: Date.now(),
        type: 'analysis',
        content: analysis,
        timestamp: new Date().toISOString()
      }]);
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getKPIStatus = (kpi) => {
    const percentage = (kpi.value / kpi.target) * 100;
    if (percentage >= 100) return 'excellent';
    if (percentage >= 90) return 'good';
    if (percentage >= 75) return 'warning';
    return 'critical';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className="space-y-6">
      {/* Header with controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">KPI Dashboard</h2>
          <p className="text-gray-600">Real-time performance tracking</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="week">This week</option>
            <option value="month">This month</option>
            <option value="quarter">This quarter</option>
            <option value="year">This year</option>
          </select>
          
          {isInitialized && (
            <button
              onClick={analyzeKPIs}
              disabled={isAnalyzing}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Bot size={16} />
                  <span>Analyze with AI</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const status = getKPIStatus(kpi);
          const statusColor = getStatusColor(status);
          
          return (
            <div key={kpi.id} className={`p-6 rounded-lg border-2 ${statusColor}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">{kpi.name}</h3>
                <div className="flex items-center space-x-1">
                  {kpi.trend === 'up' ? (
                    <TrendingUp size={16} className="text-green-500" />
                  ) : (
                    <TrendingDown size={16} className="text-red-500" />
                  )}
                  <span className={`text-sm ${kpi.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                    {kpi.change > 0 ? '+' : ''}{kpi.change}%
                  </span>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {kpi.value}
                  </span>
                  <span className="text-gray-500">{kpi.unit}</span>
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <Target size={14} className="text-gray-400" />
                  <span className="text-sm text-gray-500">
                    Target: {kpi.target}{kpi.unit}
                  </span>
                </div>
              </div>

              {/* Mini chart */}
              <div className="h-16">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={kpi.data}>
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart - Evolution */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">KPI Evolution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kpis[0]?.data || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart - Distribution by category */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribution by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={kpis}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {kpis.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      {insights.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Sparkles className="text-blue-600" size={20} />
            <h3 className="text-lg font-semibold text-blue-900">AI Insights</h3>
          </div>
          {insights.map((insight) => (
            <div key={insight.id} className="bg-white rounded-lg p-4 border border-blue-100">
              <div className="whitespace-pre-wrap text-gray-800">{insight.content}</div>
              <div className="text-xs text-gray-500 mt-2">
                {new Date(insight.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Alerts and recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2 mb-4">
            <AlertTriangle className="text-yellow-500" size={20} />
            <h3 className="text-lg font-semibold text-gray-900">Alerts</h3>
          </div>
          <div className="space-y-3">
            {kpis.filter(kpi => getKPIStatus(kpi) === 'critical' || getKPIStatus(kpi) === 'warning').map((kpi) => (
              <div key={kpi.id} className="flex items-center space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle size={16} className="text-yellow-500" />
                <div>
                  <p className="font-medium text-gray-900">{kpi.name}</p>
                  <p className="text-sm text-gray-600">
                    {kpi.value}{kpi.unit} / {kpi.target}{kpi.unit} - Below target
                  </p>
                </div>
              </div>
            ))}
            {kpis.filter(kpi => getKPIStatus(kpi) === 'critical' || getKPIStatus(kpi) === 'warning').length === 0 && (
              <p className="text-gray-500 text-center py-4">No active alerts</p>
            )}
          </div>
        </div>

        {/* Recommended actions */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2 mb-4">
            <Target className="text-green-500" size={20} />
            <h3 className="text-lg font-semibold text-gray-900">Recommended Actions</h3>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-medium text-gray-900">Improve Customer Satisfaction</p>
              <p className="text-sm text-gray-600">Implement a customer feedback system</p>
            </div>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="font-medium text-gray-900">Optimize Efficiency</p>
              <p className="text-sm text-gray-600">Analyze processes to identify bottlenecks</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KPIDashboard;

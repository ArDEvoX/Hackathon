import React, { useState, useEffect } from 'react';
import { Plus, Settings, Grid, List, Download, Upload } from 'lucide-react';
import { chartRegistry } from './charts/ChartRegistry';
import './charts/plugins'; // Auto-register plugins

const ModularDashboard = ({ client, data, onUpdate }) => {
  const [dashboardConfig, setDashboardConfig] = useState(data?.dashboardConfig || {
    widgets: [],
    layout: 'grid',
    columns: 2
  });
  const [showAddWidget, setShowAddWidget] = useState(false);
  const [selectedWidget, setSelectedWidget] = useState(null);

  // Sample data for demonstration
  const sampleDataSets = {
    trends: [
      { name: 'Jan', value: 400 },
      { name: 'Feb', value: 300 },
      { name: 'Mar', value: 600 },
      { name: 'Apr', value: 800 },
      { name: 'May', value: 500 }
    ],
    categories: [
      { name: 'Product A', value: 400 },
      { name: 'Product B', value: 300 },
      { name: 'Product C', value: 600 },
      { name: 'Product D', value: 800 }
    ],
    distribution: [
      { name: 'Desktop', value: 45 },
      { name: 'Mobile', value: 30 },
      { name: 'Tablet', value: 15 },
      { name: 'Other', value: 10 }
    ]
  };

  useEffect(() => {
    // Initialize with default widgets if none exist
    if (dashboardConfig.widgets.length === 0) {
      const defaultWidgets = [
        {
          id: 'widget-1',
          chartType: 'line-chart',
          title: 'Trends Over Time',
          description: 'Monthly performance trends',
          data: sampleDataSets.trends,
          config: {
            height: 300,
            xAxisKey: 'name',
            yAxisKey: 'value',
            lineColor: '#3B82F6'
          },
          position: { x: 0, y: 0, w: 1, h: 1 }
        },
        {
          id: 'widget-2',
          chartType: 'bar-chart',
          title: 'Category Comparison',
          description: 'Performance by category',
          data: sampleDataSets.categories,
          config: {
            height: 300,
            xAxisKey: 'name',
            yAxisKey: 'value',
            barColor: '#10B981'
          },
          position: { x: 1, y: 0, w: 1, h: 1 }
        }
      ];
      
      const newConfig = {
        ...dashboardConfig,
        widgets: defaultWidgets
      };
      
      setDashboardConfig(newConfig);
      onUpdate('performance', { ...data, dashboardConfig: newConfig });
    }
  }, []);

  const addWidget = (chartType) => {
    const chartPlugin = chartRegistry.get(chartType);
    if (!chartPlugin) return;

    const newWidget = {
      id: `widget-${Date.now()}`,
      chartType,
      title: `New ${chartPlugin.name}`,
      description: chartPlugin.description,
      data: chartPlugin.preview?.data || [],
      config: { ...chartPlugin.defaultConfig },
      position: { 
        x: dashboardConfig.widgets.length % dashboardConfig.columns, 
        y: Math.floor(dashboardConfig.widgets.length / dashboardConfig.columns), 
        w: 1, 
        h: 1 
      }
    };

    const newConfig = {
      ...dashboardConfig,
      widgets: [...dashboardConfig.widgets, newWidget]
    };

    setDashboardConfig(newConfig);
    onUpdate('performance', { ...data, dashboardConfig: newConfig });
    setShowAddWidget(false);
  };

  const updateWidget = (widgetId, updates) => {
    const newConfig = {
      ...dashboardConfig,
      widgets: dashboardConfig.widgets.map(widget =>
        widget.id === widgetId ? { ...widget, ...updates } : widget
      )
    };

    setDashboardConfig(newConfig);
    onUpdate('performance', { ...data, dashboardConfig: newConfig });
  };

  const removeWidget = (widgetId) => {
    const newConfig = {
      ...dashboardConfig,
      widgets: dashboardConfig.widgets.filter(widget => widget.id !== widgetId)
    };

    setDashboardConfig(newConfig);
    onUpdate('performance', { ...data, dashboardConfig: newConfig });
  };

  const renderWidget = (widget) => {
    const chartPlugin = chartRegistry.get(widget.chartType);
    if (!chartPlugin) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-600">Chart type "{widget.chartType}" not found</p>
        </div>
      );
    }

    const ChartComponent = chartPlugin.component;
    
    return (
      <div key={widget.id} className="relative group">
        <ChartComponent
          data={widget.data}
          config={widget.config}
          title={widget.title}
          description={widget.description}
        />
        
        {/* Widget controls */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center space-x-1 bg-white rounded-lg shadow-lg border border-gray-200 p-1">
            <button
              onClick={() => setSelectedWidget(widget)}
              className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
              title="Configure"
            >
              <Settings size={14} />
            </button>
            <button
              onClick={() => removeWidget(widget.id)}
              className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
              title="Remove"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    );
  };

  const availableCharts = chartRegistry.getAll();

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance Dashboard</h2>
          <p className="text-gray-600">Modular charts and analytics</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Layout controls */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setDashboardConfig(prev => ({ ...prev, layout: 'grid' }))}
              className={`p-2 rounded ${dashboardConfig.layout === 'grid' ? 'bg-white shadow-sm' : ''}`}
              title="Grid Layout"
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setDashboardConfig(prev => ({ ...prev, layout: 'list' }))}
              className={`p-2 rounded ${dashboardConfig.layout === 'list' ? 'bg-white shadow-sm' : ''}`}
              title="List Layout"
            >
              <List size={16} />
            </button>
          </div>

          {/* Add widget button */}
          <button
            onClick={() => setShowAddWidget(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            <span>Add Chart</span>
          </button>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className={`grid gap-6 ${
        dashboardConfig.layout === 'grid' 
          ? `grid-cols-1 lg:grid-cols-${dashboardConfig.columns}` 
          : 'grid-cols-1'
      }`}>
        {dashboardConfig.widgets.map(renderWidget)}
        
        {dashboardConfig.widgets.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            <div className="mb-4">📊</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No charts yet</h3>
            <p className="text-gray-500 mb-4">Add your first chart to get started</p>
            <button
              onClick={() => setShowAddWidget(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} />
              <span>Add Chart</span>
            </button>
          </div>
        )}
      </div>

      {/* Add Widget Modal */}
      {showAddWidget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Add New Chart</h3>
              <button
                onClick={() => setShowAddWidget(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableCharts.map((chart) => {
                const Icon = chart.icon;
                return (
                  <button
                    key={chart.id}
                    onClick={() => addWidget(chart.id)}
                    className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <Icon size={20} className="text-blue-600" />
                      <h4 className="font-medium text-gray-900">{chart.name}</h4>
                    </div>
                    <p className="text-sm text-gray-600">{chart.description}</p>
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                        {chart.category}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Widget Configuration Modal */}
      {selectedWidget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Configure Chart</h3>
              <button
                onClick={() => setSelectedWidget(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={selectedWidget.title}
                  onChange={(e) => updateWidget(selectedWidget.id, { title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={selectedWidget.description}
                  onChange={(e) => updateWidget(selectedWidget.id, { description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setSelectedWidget(null)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setSelectedWidget(null)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModularDashboard;

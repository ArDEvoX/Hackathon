import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';
import BaseChart from '../BaseChart';
import { createChartPlugin, CHART_CATEGORIES } from '../ChartRegistry';

const LineChartComponent = ({ data, config, title, description }) => {
  const {
    xAxisKey = 'name',
    yAxisKey = 'value',
    lineColor = '#3B82F6',
    strokeWidth = 2,
    showDots = true,
    showGrid = true,
    showLegend = true,
    showTooltip = true,
    curved = false
  } = config;

  return (
    <BaseChart title={title} description={description} config={config}>
      <LineChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey={xAxisKey} />
        <YAxis />
        {showTooltip && <Tooltip />}
        {showLegend && <Legend />}
        <Line 
          type={curved ? "monotone" : "linear"}
          dataKey={yAxisKey} 
          stroke={lineColor} 
          strokeWidth={strokeWidth}
          dot={showDots}
        />
      </LineChart>
    </BaseChart>
  );
};

// Configuration schema for the line chart
const configSchema = {
  xAxisKey: {
    type: 'string',
    label: 'X Axis Field',
    default: 'name',
    required: true
  },
  yAxisKey: {
    type: 'string',
    label: 'Y Axis Field',
    default: 'value',
    required: true
  },
  lineColor: {
    type: 'color',
    label: 'Line Color',
    default: '#3B82F6'
  },
  strokeWidth: {
    type: 'number',
    label: 'Line Width',
    default: 2,
    min: 1,
    max: 10
  },
  showDots: {
    type: 'boolean',
    label: 'Show Data Points',
    default: true
  },
  showGrid: {
    type: 'boolean',
    label: 'Show Grid',
    default: true
  },
  showLegend: {
    type: 'boolean',
    label: 'Show Legend',
    default: true
  },
  showTooltip: {
    type: 'boolean',
    label: 'Show Tooltip',
    default: true
  },
  curved: {
    type: 'boolean',
    label: 'Curved Line',
    default: false
  }
};

// Data requirements
const dataRequirements = {
  minRows: 2,
  requiredFields: ['name', 'value'],
  fieldTypes: {
    name: 'string',
    value: 'number'
  }
};

// Default configuration
const defaultConfig = {
  height: 300,
  xAxisKey: 'name',
  yAxisKey: 'value',
  lineColor: '#3B82F6',
  strokeWidth: 2,
  showDots: true,
  showGrid: true,
  showLegend: true,
  showTooltip: true,
  curved: false
};

// Sample data for preview
const sampleData = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 },
  { name: 'May', value: 500 }
];

// Create the plugin
const LineChartPlugin = createChartPlugin({
  id: 'line-chart',
  name: 'Line Chart',
  description: 'Display trends and changes over time',
  category: CHART_CATEGORIES.TREND,
  component: LineChartComponent,
  icon: TrendingUp,
  configSchema,
  dataRequirements,
  defaultConfig,
  preview: {
    data: sampleData,
    config: defaultConfig
  }
});

export default LineChartPlugin;

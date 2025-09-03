import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { BarChart3 } from 'lucide-react';
import BaseChart from '../BaseChart';
import { createChartPlugin, CHART_CATEGORIES } from '../ChartRegistry';

const BarChartComponent = ({ data, config, title, description }) => {
  const {
    xAxisKey = 'name',
    yAxisKey = 'value',
    barColor = '#10B981',
    showGrid = true,
    showLegend = true,
    showTooltip = true,
    orientation = 'vertical'
  } = config;

  return (
    <BaseChart title={title} description={description} config={config}>
      <BarChart data={data} layout={orientation === 'horizontal' ? 'horizontal' : 'vertical'}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey={xAxisKey} type={orientation === 'horizontal' ? 'number' : 'category'} />
        <YAxis type={orientation === 'horizontal' ? 'category' : 'number'} />
        {showTooltip && <Tooltip />}
        {showLegend && <Legend />}
        <Bar dataKey={yAxisKey} fill={barColor} />
      </BarChart>
    </BaseChart>
  );
};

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
  barColor: {
    type: 'color',
    label: 'Bar Color',
    default: '#10B981'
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
  orientation: {
    type: 'select',
    label: 'Orientation',
    options: [
      { value: 'vertical', label: 'Vertical' },
      { value: 'horizontal', label: 'Horizontal' }
    ],
    default: 'vertical'
  }
};

const dataRequirements = {
  minRows: 1,
  requiredFields: ['name', 'value'],
  fieldTypes: {
    name: 'string',
    value: 'number'
  }
};

const defaultConfig = {
  height: 300,
  xAxisKey: 'name',
  yAxisKey: 'value',
  barColor: '#10B981',
  showGrid: true,
  showLegend: true,
  showTooltip: true,
  orientation: 'vertical'
};

const sampleData = [
  { name: 'Product A', value: 400 },
  { name: 'Product B', value: 300 },
  { name: 'Product C', value: 600 },
  { name: 'Product D', value: 800 },
  { name: 'Product E', value: 500 }
];

const BarChartPlugin = createChartPlugin({
  id: 'bar-chart',
  name: 'Bar Chart',
  description: 'Compare values across categories',
  category: CHART_CATEGORIES.COMPARISON,
  component: BarChartComponent,
  icon: BarChart3,
  configSchema,
  dataRequirements,
  defaultConfig,
  preview: {
    data: sampleData,
    config: defaultConfig
  }
});

export default BarChartPlugin;

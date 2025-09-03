import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import BaseChart from '../BaseChart';
import { createChartPlugin, CHART_CATEGORIES } from '../ChartRegistry';

const PieChartComponent = ({ data, config, title, description }) => {
  const {
    nameKey = 'name',
    valueKey = 'value',
    colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
    showLabels = true,
    showLegend = true,
    showTooltip = true,
    innerRadius = 0,
    outerRadius = 80,
    labelLine = false
  } = config;

  const COLORS = colors;

  return (
    <BaseChart title={title} description={description} config={config}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={labelLine}
          label={showLabels ? ({ name, value, percent }) => `${name}: ${(percent * 100).toFixed(0)}%` : false}
          outerRadius={outerRadius}
          innerRadius={innerRadius}
          fill="#8884d8"
          dataKey={valueKey}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        {showTooltip && <Tooltip />}
        {showLegend && <Legend />}
      </PieChart>
    </BaseChart>
  );
};

const configSchema = {
  nameKey: {
    type: 'string',
    label: 'Name Field',
    default: 'name',
    required: true
  },
  valueKey: {
    type: 'string',
    label: 'Value Field',
    default: 'value',
    required: true
  },
  colors: {
    type: 'colorArray',
    label: 'Color Palette',
    default: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']
  },
  showLabels: {
    type: 'boolean',
    label: 'Show Labels',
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
  innerRadius: {
    type: 'number',
    label: 'Inner Radius',
    default: 0,
    min: 0,
    max: 100,
    description: 'Set to > 0 for donut chart'
  },
  outerRadius: {
    type: 'number',
    label: 'Outer Radius',
    default: 80,
    min: 20,
    max: 150
  },
  labelLine: {
    type: 'boolean',
    label: 'Show Label Lines',
    default: false
  }
};

const dataRequirements = {
  minRows: 2,
  requiredFields: ['name', 'value'],
  fieldTypes: {
    name: 'string',
    value: 'number'
  }
};

const defaultConfig = {
  height: 300,
  nameKey: 'name',
  valueKey: 'value',
  colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
  showLabels: true,
  showLegend: true,
  showTooltip: true,
  innerRadius: 0,
  outerRadius: 80,
  labelLine: false
};

const sampleData = [
  { name: 'Desktop', value: 45 },
  { name: 'Mobile', value: 30 },
  { name: 'Tablet', value: 15 },
  { name: 'Other', value: 10 }
];

const PieChartPlugin = createChartPlugin({
  id: 'pie-chart',
  name: 'Pie Chart',
  description: 'Show proportions and percentages',
  category: CHART_CATEGORIES.DISTRIBUTION,
  component: PieChartComponent,
  icon: PieChartIcon,
  configSchema,
  dataRequirements,
  defaultConfig,
  preview: {
    data: sampleData,
    config: defaultConfig
  }
});

export default PieChartPlugin;

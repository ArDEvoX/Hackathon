// Registry for chart plugins
class ChartRegistry {
  constructor() {
    this.charts = new Map();
  }

  register(chartPlugin) {
    if (!chartPlugin.id || !chartPlugin.name || !chartPlugin.component) {
      throw new Error('Chart plugin must have id, name, and component properties');
    }
    this.charts.set(chartPlugin.id, chartPlugin);
  }

  unregister(chartId) {
    this.charts.delete(chartId);
  }

  get(chartId) {
    return this.charts.get(chartId);
  }

  getAll() {
    return Array.from(this.charts.values());
  }

  getByCategory(category) {
    return this.getAll().filter(chart => chart.category === category);
  }
}

// Global chart registry instance
export const chartRegistry = new ChartRegistry();

// Chart plugin interface
export const createChartPlugin = ({
  id,
  name,
  description,
  category,
  component,
  icon,
  configSchema,
  dataRequirements,
  defaultConfig,
  preview
}) => {
  return {
    id,
    name,
    description,
    category,
    component,
    icon,
    configSchema: configSchema || {},
    dataRequirements: dataRequirements || {},
    defaultConfig: defaultConfig || {},
    preview: preview || null
  };
};

// Chart categories
export const CHART_CATEGORIES = {
  BASIC: 'basic',
  ADVANCED: 'advanced',
  KPI: 'kpi',
  COMPARISON: 'comparison',
  TREND: 'trend',
  DISTRIBUTION: 'distribution'
};

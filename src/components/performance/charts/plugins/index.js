// Chart plugins registry
import { chartRegistry } from '../ChartRegistry';
import LineChartPlugin from './LineChartPlugin';
import BarChartPlugin from './BarChartPlugin';
import PieChartPlugin from './PieChartPlugin';

// Register all chart plugins
export const registerChartPlugins = () => {
  chartRegistry.register(LineChartPlugin);
  chartRegistry.register(BarChartPlugin);
  chartRegistry.register(PieChartPlugin);
};

// Export plugins for direct use
export {
  LineChartPlugin,
  BarChartPlugin,
  PieChartPlugin
};

// Auto-register plugins when this module is imported
registerChartPlugins();

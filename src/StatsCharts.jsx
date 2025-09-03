import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';

const StatsCharts = ({ 
  results, 
  allExpenses, 
  allTransactions, 
  manualMatches, 
  validatedExpenses, 
  validatedTransactions,
  dateFilterFrom,
  dateFilterTo,
  filterExpensesByDateRange,
  filterTransactionsByDateRange,
  parseDate,
  parseAmount,
  formatDate
}) => {
  
  // Couleurs pour les graphiques
  const COLORS = {
    matched: '#10B981',      // Vert
    unmatched: '#F59E0B',    // Orange
    validated: '#8B5CF6',    // Violet
    transactions: '#EF4444', // Rouge
    manual: '#6366F1'        // Indigo
  };

  // Données pour le graphique de répartition des matches
  const getMatchDistributionData = () => {
    if (!results) return [];
    
    return [
      {
        name: 'Matchées',
        value: results.stats.matchedCount,
        color: COLORS.matched
      },
      {
        name: 'Non Remboursées',
        value: results.stats.unmatchedExpensesCount,
        color: COLORS.unmatched
      },
      {
        name: 'Débits Non Matchés',
        value: results.stats.unmatchedTransactionsCount,
        color: COLORS.transactions
      }
    ];
  };

  // Données pour le graphique des montants
  const getAmountData = () => {
    if (!results) return [];

    const matchedAmount = results.matched.reduce((sum, match) => sum + match.expenseAmount, 0);
    const unmatchedExpensesAmount = results.unmatchedExpenses.reduce((sum, expense) => sum + parseAmount(expense['expense_amount_in_euro']), 0);
    const unmatchedTransactionsAmount = results.unmatchedTransactions.reduce((sum, transaction) => sum + Math.abs(parseAmount(transaction.debit)), 0);

    return [
      {
        name: 'Matchées',
        montant: matchedAmount,
        color: COLORS.matched
      },
      {
        name: 'Non Remboursées',
        montant: unmatchedExpensesAmount,
        color: COLORS.unmatched
      },
      {
        name: 'Débits Non Matchés',
        montant: unmatchedTransactionsAmount,
        color: COLORS.transactions
      }
    ];
  };

  // Données pour l'évolution temporelle des expenses
  const getTimelineData = () => {
    let expenses = allExpenses.filter(expense => ['Validated', 'Paid'].includes(expense.Status));
    expenses = filterExpensesByDateRange(expenses);

    // Grouper par mois
    const monthlyData = {};
    
    expenses.forEach(expense => {
      const date = parseDate(expense['Bill Date']);
      if (date) {
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = {
            month: monthKey,
            expenses: 0,
            montant: 0
          };
        }
        monthlyData[monthKey].expenses += 1;
        monthlyData[monthKey].montant += parseAmount(expense['expense_amount_in_euro']) || 0;
      }
    });

    return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
  };

  // Données pour les types d'expenses
  const getExpenseTypeData = () => {
    let expenses = allExpenses.filter(expense => ['Validated', 'Paid'].includes(expense.Status));
    expenses = filterExpensesByDateRange(expenses);

    const typeData = {};
    
    expenses.forEach(expense => {
      const type = expense['Expense Type'] || 'Non défini';
      if (!typeData[type]) {
        typeData[type] = {
          type: type,
          count: 0,
          montant: 0
        };
      }
      typeData[type].count += 1;
      typeData[type].montant += parseAmount(expense['expense_amount_in_euro']) || 0;
    });

    return Object.values(typeData)
      .sort((a, b) => b.montant - a.montant)
      .slice(0, 10); // Top 10
  };

  // Données pour les statistiques de validation
  const getValidationStatsData = () => {
    const autoMatches = results?.matched.filter(match => match.type === 'Auto').length || 0;
    const manualMatchesCount = manualMatches.length;
    const individualValidations = validatedExpenses.length + validatedTransactions.length;

    return [
      {
        name: 'Matches Auto',
        value: autoMatches,
        color: COLORS.matched
      },
      {
        name: 'Matches Manuels',
        value: manualMatchesCount,
        color: COLORS.manual
      },
      {
        name: 'Validations Individuelles',
        value: individualValidations,
        color: COLORS.validated
      }
    ];
  };

  // Données pour le résumé par Close Date
  const getCloseDateData = () => {
    let paidExpenses = allExpenses.filter(expense => expense.Status === 'Paid');
    paidExpenses = filterExpensesByDateRange(paidExpenses);
    
    const groupedByCloseDate = {};
    
    paidExpenses.forEach(expense => {
      const closeDate = expense['Close Date'];
      if (closeDate) {
        const closeDateStr = formatDate(closeDate);
        if (!groupedByCloseDate[closeDateStr]) {
          groupedByCloseDate[closeDateStr] = 0;
        }
        groupedByCloseDate[closeDateStr] += parseAmount(expense['expense_amount_in_euro']) || 0;
      }
    });
    
    return Object.entries(groupedByCloseDate)
      .map(([closeDate, total]) => ({ closeDate, montant: total }))
      .sort((a, b) => parseDate(a.closeDate) - parseDate(b.closeDate));
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
          <p className="font-semibold">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' && entry.name.includes('montant') 
                ? `${entry.value.toFixed(2)}€` 
                : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Titre */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">📊 Statistiques et Graphiques</h2>
        <p className="text-gray-600">
          Période analysée : {formatDate(dateFilterFrom)} - {formatDate(dateFilterTo)}
        </p>
      </div>

      {/* Graphiques de répartition */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Répartition des opérations */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Répartition des Opérations</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getMatchDistributionData()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {getMatchDistributionData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition des montants */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Répartition des Montants (€)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getAmountData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`${value.toFixed(2)}€`, 'Montant']} />
              <Bar dataKey="montant" fill={COLORS.matched}>
                {getAmountData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Évolution temporelle */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Évolution Mensuelle des Expenses</h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={getTimelineData()}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="montant"
              stackId="1"
              stroke={COLORS.matched}
              fill={COLORS.matched}
              fillOpacity={0.6}
              name="Montant (€)"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="expenses"
              stroke={COLORS.manual}
              strokeWidth={3}
              name="Nombre d'expenses"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Types d'expenses */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Top 10 - Types d'Expenses par Montant</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={getExpenseTypeData()} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="type" type="category" width={150} />
            <Tooltip formatter={(value, name) => [
              name === 'montant' ? `${value.toFixed(2)}€` : value,
              name === 'montant' ? 'Montant' : 'Nombre'
            ]} />
            <Legend />
            <Bar dataKey="montant" fill={COLORS.matched} name="Montant (€)" />
            <Bar dataKey="count" fill={COLORS.validated} name="Nombre" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Statistiques de validation */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Méthodes de Validation</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getValidationStatsData()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {getValidationStatsData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Close Date Summary */}
        {getCloseDateData().length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Expenses Paid par Close Date</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getCloseDateData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="closeDate" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip formatter={(value) => [`${value.toFixed(2)}€`, 'Montant']} />
                <Bar dataKey="montant" fill={COLORS.validated} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Résumé numérique */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Résumé Numérique</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {results?.stats.matchedCount || 0}
            </div>
            <div className="text-sm text-gray-600">Opérations Matchées</div>
            <div className="text-xs text-green-600 font-semibold">
              {getAmountData().find(d => d.name === 'Matchées')?.montant.toFixed(2) || '0.00'}€
            </div>
          </div>
          
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">
              {results?.stats.unmatchedExpensesCount || 0}
            </div>
            <div className="text-sm text-gray-600">Non Remboursées</div>
            <div className="text-xs text-yellow-600 font-semibold">
              {getAmountData().find(d => d.name === 'Non Remboursées')?.montant.toFixed(2) || '0.00'}€
            </div>
          </div>
          
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {results?.stats.unmatchedTransactionsCount || 0}
            </div>
            <div className="text-sm text-gray-600">Débits Non Matchés</div>
            <div className="text-xs text-red-600 font-semibold">
              {getAmountData().find(d => d.name === 'Débits Non Matchés')?.montant.toFixed(2) || '0.00'}€
            </div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {manualMatches.length + validatedExpenses.length + validatedTransactions.length}
            </div>
            <div className="text-sm text-gray-600">Validations Manuelles</div>
            <div className="text-xs text-purple-600 font-semibold">
              Total Interventions
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsCharts;

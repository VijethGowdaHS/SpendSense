import { Bar } from 'react-chartjs-2';
import { BASE_CHART_TEXT_COLOR, BASE_GRID_COLOR } from './ChartConfig';
import { formatCurrency } from '../utils/formatters';

export default function BudgetUtilisationBarChart({ data = [], currency = 'INR' }) {
  const chartData = {
    labels: data.map((item) => item.category),
    datasets: [
      {
        label: 'Budget Limit',
        data: data.map((item) => item.amount),
        backgroundColor: 'rgba(59, 130, 246, 0.35)',
        borderColor: '#3b82f6',
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'Actual Spent',
        data: data.map((item) => item.spent),
        backgroundColor: data.map((item) =>
          item.percentage >= 100
            ? 'rgba(244, 63, 94, 0.85)'
            : item.percentage >= 80
            ? 'rgba(245, 158, 11, 0.85)'
            : 'rgba(139, 92, 246, 0.85)'
        ),
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#cbd5e1',
          boxWidth: 12,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: '#0f1629',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.raw, currency)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: BASE_CHART_TEXT_COLOR },
      },
      y: {
        beginAtZero: true,
        grid: { color: BASE_GRID_COLOR },
        ticks: {
          color: BASE_CHART_TEXT_COLOR,
          callback: (val) => formatCurrency(val, currency),
        },
      },
    },
  };

  return (
    <div className="relative h-72 w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}

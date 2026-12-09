import { Bar } from 'react-chartjs-2';
import { BASE_CHART_TEXT_COLOR, BASE_GRID_COLOR } from './ChartConfig';
import { formatCurrency } from '../utils/formatters';

export default function IncomeExpenseBarChart({ data = [], currency = 'INR' }) {
  const chartData = {
    labels: data.map((item) => item.label),
    datasets: [
      {
        label: 'Income',
        data: data.map((item) => item.income),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: '#3b82f6',
        borderWidth: 1,
        borderRadius: 6,
        barPercentage: 0.7,
      },
      {
        label: 'Expenses',
        data: data.map((item) => item.expense),
        backgroundColor: 'rgba(139, 92, 246, 0.8)',
        borderColor: '#8b5cf6',
        borderWidth: 1,
        borderRadius: 6,
        barPercentage: 0.7,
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
          pointStyle: 'circle',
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

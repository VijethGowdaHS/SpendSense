import { Line } from 'react-chartjs-2';
import { BASE_CHART_TEXT_COLOR, BASE_GRID_COLOR } from './ChartConfig';
import { formatCurrency } from '../utils/formatters';

export default function SpendingTrendLineChart({ data = [], currency = 'INR' }) {
  const chartData = {
    labels: data.map((item) => item.label),
    datasets: [
      {
        label: 'Monthly Spending',
        data: data.map((item) => item.expense),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.16)',
        pointBackgroundColor: '#a78bfa',
        pointBorderColor: '#0f1629',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.35,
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
          label: (ctx) => `Spent: ${formatCurrency(ctx.raw, currency)}`,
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
      <Line data={chartData} options={options} />
    </div>
  );
}

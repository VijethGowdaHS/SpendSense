import { Doughnut } from 'react-chartjs-2';
import './ChartConfig';
import { CATEGORY_COLORS } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';

export default function CategoryDoughnutChart({ data = [], currency = 'INR' }) {
  const chartData = {
    labels: data.map((item) => item.category),
    datasets: [
      {
        data: data.map((item) => item.total),
        backgroundColor: data.map((item) => CATEGORY_COLORS[item.category] || '#64748b'),
        borderColor: '#11182c',
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#cbd5e1',
          padding: 14,
          boxWidth: 10,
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
          label: (ctx) => {
            const item = data[ctx.dataIndex];
            return `${item.category}: ${formatCurrency(item.total, currency)} (${item.percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="relative h-72 w-full">
      <Doughnut data={chartData} options={options} />
    </div>
  );
}

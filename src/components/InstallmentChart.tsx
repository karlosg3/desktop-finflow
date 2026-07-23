import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface InstallmentChartProps {
  baselineMonthly: number[];
  simulatedMonthly?: number[];
}

export function InstallmentChart({ baselineMonthly, simulatedMonthly }: InstallmentChartProps) {
  const months = [
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
  ];

  const data = {
    labels: months,
    datasets: [
      {
        label: 'Current Monthly Card Bills ($)',
        data: baselineMonthly,
        backgroundColor: 'rgba(56, 189, 248, 0.85)',
        borderRadius: 8,
      },
      ...(simulatedMonthly
        ? [
            {
              label: 'Simulated Purchase Impact ($)',
              data: simulatedMonthly,
              backgroundColor: 'rgba(244, 63, 94, 0.85)',
              borderRadius: 8,
            },
          ]
        : []),
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: '12-Month Future Credit Liabilities Projection',
        font: { size: 16, weight: 'bold' as const },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: string | number) => `$${value}`,
        },
      },
    },
  };

  return (
    <div className="bg-white/80 p-4 rounded-2xl shadow-inner border border-slate-200">
      <Bar data={data} options={options} />
    </div>
  );
}

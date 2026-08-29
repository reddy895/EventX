import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export const CategoryDistributionChart = ({ ticketBreakdown = {} }) => {
  const labels = ['Early Bird', 'Regular General', 'VIP Founders', 'Sponsors'];
  const values = [
    ticketBreakdown.EARLY_BIRD || 12,
    ticketBreakdown.REGULAR || 45,
    ticketBreakdown.VIP || 8,
    ticketBreakdown.SPONSOR || 5,
  ];

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: [
          '#2563EB', // Primary Blue
          '#4F46E5', // Primary Indigo
          '#0D9488', // Accent Teal
          '#64748B', // Neutral Slate
        ],
        borderColor: '#FFFFFF',
        borderWidth: 3,
        hoverOffset: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { family: 'Inter', size: 11 },
          color: '#475569',
          boxWidth: 10,
          padding: 12,
        },
      },
      tooltip: {
        backgroundColor: '#0F172A',
        cornerRadius: 8,
        padding: 10,
      },
    },
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle flex flex-col justify-between">
      <div className="mb-2">
        <h3 className="font-bold text-sm text-slate-900">Ticket Tier Distribution</h3>
        <p className="text-xs text-slate-500">Breakdown of registered attendees by pass tier</p>
      </div>

      <div className="h-56 relative flex items-center justify-center my-2">
        <Doughnut data={data} options={options} />
      </div>
    </div>
  );
};

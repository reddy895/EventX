import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const AttendanceChart = ({ hourlyVelocity = [] }) => {
  const labels = hourlyVelocity.map((h) => h.time);
  const dataPoints = hourlyVelocity.map((h) => h.count);

  const data = {
    labels,
    datasets: [
      {
        label: 'Check-in Rate (Attendees / Hour)',
        data: dataPoints,
        backgroundColor: 'rgba(37, 99, 235, 0.85)',
        borderColor: '#2563EB',
        borderRadius: 8,
        hoverBackgroundColor: '#1D4ED8',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0F172A',
        titleFont: { family: 'Inter', size: 12 },
        bodyFont: { family: 'Inter', size: 12 },
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Inter', size: 11 }, color: '#64748B' },
      },
      y: {
        grid: { color: '#F1F5F9' },
        ticks: { font: { family: 'Inter', size: 11 }, color: '#64748B' },
      },
    },
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-sm text-slate-900">Attendance Velocity</h3>
          <p className="text-xs text-slate-500">Hourly badge scan rate through venue turnstiles</p>
        </div>
        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
          Peak: 10:00 AM (95/hr)
        </span>
      </div>

      <div className="h-64">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
};

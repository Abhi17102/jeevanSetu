import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom' },
  },
};

function AnalyticsChart({ analytics }) {
  if (!analytics) return null;

  const icuData = {
    labels: ['ICU Occupancy'],
    datasets: [
      {
        label: 'Occupancy %',
        data: [analytics.icuOccupancyPercent],
        backgroundColor: '#2563eb',
      },
    ],
  };

  const bloodData = {
    labels: analytics.bloodDistribution.map((b) => b.type),
    datasets: [
      {
        data: analytics.bloodDistribution.map((b) => b.count),
        backgroundColor: [
          '#ef4444',
          '#f97316',
          '#eab308',
          '#22c55e',
          '#14b8a6',
          '#3b82f6',
          '#8b5cf6',
          '#ec4899',
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="analytics-charts">
      <div className="chart-card">
        <h4>ICU Occupancy</h4>
        <div className="chart-wrapper" style={{ height: 200 }}>
          <Bar data={icuData} options={chartOptions} />
        </div>
        <p className="chart-value">{analytics.icuOccupancyPercent?.toFixed(1)}% occupied</p>
      </div>

      <div className="chart-card">
        <h4>Blood Stock Distribution</h4>
        <div className="chart-wrapper" style={{ height: 250 }}>
          <Doughnut data={bloodData} options={chartOptions} />
        </div>
      </div>

      <div className="chart-card stat-card">
        <h4>Active Reservations</h4>
        <p className="big-stat">{analytics.activeReservations}</p>
      </div>
    </div>
  );
}

export default AnalyticsChart;

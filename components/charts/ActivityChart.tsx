"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface DailyData {
  date: string;
  count: number;
}

export function ActivityChart({ data }: { data: DailyData[] }) {
  const labels = data.map((d) => {
    const date = new Date(d.date + "T00:00:00");
    return date.toLocaleDateString("en-AU", { month: "short", day: "numeric" });
  });

  const chartData = {
    labels,
    datasets: [
      {
        label: "Toads Busted",
        data: data.map((d) => d.count),
        backgroundColor: "rgba(34, 197, 94, 0.7)",
        borderColor: "rgba(34, 197, 94, 1)",
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1f2937",
        titleColor: "#9ca3af",
        bodyColor: "#f3f4f6",
        callbacks: {
          label: (ctx: { raw: unknown }) => ` ${ctx.raw} toads`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: "rgba(255,255,255,0.05)" },
        ticks: {
          color: "#6b7280",
          maxTicksLimit: 8,
          font: { size: 11 },
        },
      },
      y: {
        grid: { color: "rgba(255,255,255,0.05)" },
        ticks: { color: "#6b7280", font: { size: 11 } },
        beginAtZero: true,
      },
    },
  };

  return (
    <div style={{ height: "200px" }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}

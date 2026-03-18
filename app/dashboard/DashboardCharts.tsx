"use client";

import { ActivityChart } from "@/components/charts/ActivityChart";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const METHOD_LABELS: Record<string, string> = {
  "humane-capture": "Humane Capture",
  freeze: "Freeze",
  co2: "CO₂",
  other: "Other",
};

const METHOD_COLORS = ["#22c55e", "#3b82f6", "#8b5cf6", "#f97316"];

interface Props {
  dailyData: { date: string; count: number }[];
  methodBreakdown: Record<string, number>;
}

export function DashboardCharts({ dailyData, methodBreakdown }: Props) {
  const methodEntries = Object.entries(methodBreakdown);

  const doughnutData = {
    labels: methodEntries.map(([k]) => METHOD_LABELS[k] ?? k),
    datasets: [
      {
        data: methodEntries.map(([, v]) => v),
        backgroundColor: METHOD_COLORS,
        borderColor: "#111827",
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="space-y-4">
      <ActivityChart data={dailyData} />
      {methodEntries.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-gray-500 mb-3">Bust Methods</p>
          <div className="flex items-center gap-6">
            <div style={{ width: 120, height: 120 }}>
              <Doughnut
                data={doughnutData}
                options={{
                  plugins: { legend: { display: false } },
                  cutout: "65%",
                }}
              />
            </div>
            <div className="space-y-1.5">
              {methodEntries.map(([method, count], i) => (
                <div key={method} className="flex items-center gap-2 text-sm">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: METHOD_COLORS[i % METHOD_COLORS.length] }}
                  />
                  <span className="text-gray-400">{METHOD_LABELS[method] ?? method}</span>
                  <span className="text-gray-200 font-semibold ml-auto">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

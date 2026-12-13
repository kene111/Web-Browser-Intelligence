import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import type { DomainAnalytics } from "@/types/analytics.types";

interface WebsiteUsageChartProps {
  data: DomainAnalytics[];
}

const COLORS = [
  "#6366f1",
  "#06b6d4",
  "#f59e0b",
  "#10b981",
  "#ec4899",
  "#94a3b8",
];

function formatMinutes(value: number) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;

  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

export function WebsiteUsageChart({
  data,
}: WebsiteUsageChartProps) {
  const sortedData = [...data]
    .filter((item) => item.durationMs > 0)
    .sort((a, b) => b.durationMs - a.durationMs);

  const topFive = sortedData.slice(0, 5);
  const remaining = sortedData.slice(5);

  const chartData = [
    ...topFive.map((item) => ({
      name: item.domain,
      duration: Math.round(item.durationMs / 60000),
    })),
  ];

  const otherDuration = remaining.reduce(
    (total, item) => total + item.durationMs,
    0,
  );

  if (otherDuration > 0) {
    chartData.push({
      name: "Other websites",
      duration: Math.round(otherDuration / 60000),
    });
  }

  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="mb-1 text-lg font-semibold">
        Website usage distribution
      </h3>

      <p className="mb-5 text-sm text-gray-500">
        Where your browsing time goes
      </p>

      {chartData.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-gray-500">
          No browsing activity available yet.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="duration"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) => [
                  formatMinutes(Number(value)),
                  "Browsing time",
                ]}
              />

              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
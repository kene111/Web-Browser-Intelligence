import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { DailyAnalytics } from "@/types/analytics.types";

interface DailyBrowsingChartProps {
  data: DailyAnalytics[];
}

function formatMinutes(value: number) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;

  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

export function DailyBrowsingChart({
  data,
}: DailyBrowsingChartProps) {
  const chartData = data.map((item) => ({
    date: new Date(`${item.date}T12:00:00`).toLocaleDateString(
      undefined,
      { weekday: "short" },
    ),
    duration: Math.round(item.durationMs / 60000),
  }));

  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="mb-1 text-lg font-semibold">
        Daily browsing trend
      </h3>

      <p className="mb-5 text-sm text-gray-500">
        Time spent browsing each day
      </p>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis dataKey="date" />

            <YAxis
              tickFormatter={formatMinutes}
              width={65}
            />

            <Tooltip
              formatter={(value) => [
                formatMinutes(Number(value)),
                "Browsing time",
              ]}
            />

            <Bar
              dataKey="duration"
              fill="#6366f1"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
"use client";

interface MetricCardProps {
  title: string;
  last7: number;
  last30: number;
  last60: number;
  lifetime: number;
  prefix?: string;
  format?: "currency" | "number";
}

function formatValue(value: number, format: "currency" | "number" = "number", prefix = "") {
  if (format === "currency") {
    return `${prefix}$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `${prefix}${value.toLocaleString("en-US")}`;
}

export default function MetricCard({ title, last7, last30, last60, lifetime, prefix = "", format = "number" }: MetricCardProps) {
  const periods = [
    { label: "Last 7 Days", value: last7 },
    { label: "Last 30 Days", value: last30 },
    { label: "Last 60 Days", value: last60 },
    { label: "Lifetime", value: lifetime },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-blue-700">
        <h3 className="text-sm font-semibold text-white uppercase tracking-wide">{title}</h3>
      </div>
      <div className="grid grid-cols-2 divide-x divide-y divide-gray-100">
        {periods.map((p) => (
          <div key={p.label} className="px-5 py-4 text-center">
            <p className="text-xs text-gray-500 mb-1">{p.label}</p>
            <p className="text-xl font-bold text-gray-900">
              {formatValue(p.value, format, prefix)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

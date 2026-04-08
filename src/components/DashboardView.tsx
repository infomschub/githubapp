"use client";

import MetricCard from "./MetricCard";

interface AggregatedMetrics {
  adSpend: number;
  adLeads: number;
  ghlLeads: number;
  ghlBookedAppointments: number;
}

interface DashboardData {
  clientId: string;
  clientName: string;
  last7: AggregatedMetrics;
  last30: AggregatedMetrics;
  last60: AggregatedMetrics;
  lifetime: AggregatedMetrics;
}

interface DashboardViewProps {
  data: DashboardData;
  showHeader?: boolean;
}

export default function DashboardView({ data, showHeader = true }: DashboardViewProps) {
  return (
    <div>
      {showHeader && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{data.clientName}</h2>
          <p className="text-sm text-gray-500 mt-1">Reporting Dashboard</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <MetricCard
          title="Total Ad Spend"
          format="currency"
          last7={data.last7.adSpend}
          last30={data.last30.adSpend}
          last60={data.last60.adSpend}
          lifetime={data.lifetime.adSpend}
        />
        <MetricCard
          title="Total Leads in Ads Manager"
          last7={data.last7.adLeads}
          last30={data.last30.adLeads}
          last60={data.last60.adLeads}
          lifetime={data.lifetime.adLeads}
        />
        <MetricCard
          title="Total Leads in GHL"
          last7={data.last7.ghlLeads}
          last30={data.last30.ghlLeads}
          last60={data.last60.ghlLeads}
          lifetime={data.lifetime.ghlLeads}
        />
        <MetricCard
          title="Total Booked Appointments"
          last7={data.last7.ghlBookedAppointments}
          last30={data.last30.ghlBookedAppointments}
          last60={data.last60.ghlBookedAppointments}
          lifetime={data.lifetime.ghlBookedAppointments}
        />
      </div>
    </div>
  );
}

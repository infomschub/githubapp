"use client";

import { useState, useEffect, useCallback } from "react";
import ClientTabs from "@/components/ClientTabs";
import DashboardView from "@/components/DashboardView";
import AddClientModal from "@/components/AddClientModal";
import ShareLinkButton from "@/components/ShareLinkButton";

interface ClientInfo {
  id: string;
  name: string;
  shareToken: string;
  fbAdAccountId: string | null;
  ghlLocationId: string | null;
}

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

export default function DashboardPage() {
  const [clients, setClients] = useState<ClientInfo[]>([]);
  const [activeClientId, setActiveClientId] = useState<string>("");
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const fetchClients = useCallback(async () => {
    const res = await fetch("/api/clients");
    const data: ClientInfo[] = await res.json();
    setClients(data);
    if (data.length > 0 && !activeClientId) {
      setActiveClientId(data[0].id);
    }
    return data;
  }, [activeClientId]);

  const fetchMetrics = useCallback(async (clientId: string) => {
    if (!clientId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/metrics?clientId=${clientId}`);
      const data = await res.json();
      setDashboardData(data);
    } catch {
      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients().then(() => setLoading(false));
  }, [fetchClients]);

  useEffect(() => {
    if (activeClientId) {
      fetchMetrics(activeClientId);
    }
  }, [activeClientId, fetchMetrics]);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    if (!activeClientId) return;
    const interval = setInterval(() => fetchMetrics(activeClientId), 60000);
    return () => clearInterval(interval);
  }, [activeClientId, fetchMetrics]);

  async function handleSync() {
    setSyncing(true);
    try {
      await fetch("/api/sync", {
        method: "POST",
        headers: { "x-sync-secret": "manual-sync" },
      });
      if (activeClientId) {
        await fetchMetrics(activeClientId);
      }
    } finally {
      setSyncing(false);
    }
  }

  async function handleDeleteClient(clientId: string) {
    if (!confirm("Are you sure you want to delete this client? All data will be lost.")) return;
    await fetch(`/api/clients/${clientId}`, { method: "DELETE" });
    const updated = await fetchClients();
    if (updated.length > 0) {
      setActiveClientId(updated[0].id);
    } else {
      setActiveClientId("");
      setDashboardData(null);
    }
  }

  const activeClient = clients.find((c) => c.id === activeClientId);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">Agency Dashboard</h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleSync}
                disabled={syncing}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors disabled:opacity-50"
              >
                {syncing ? "Syncing..." : "Sync Data"}
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                + Add Client
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {clients.length === 0 && !loading ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl text-gray-400">+</span>
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">No clients yet</h2>
            <p className="text-gray-500 mb-6">Add your first client to get started with the dashboard.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Add Your First Client
            </button>
          </div>
        ) : (
          <>
            {/* Client Tabs */}
            <div className="bg-white rounded-t-xl shadow-sm border border-gray-200 border-b-0">
              <ClientTabs
                clients={clients}
                activeId={activeClientId}
                onSelect={setActiveClientId}
              />
            </div>

            {/* Dashboard Content */}
            <div className="bg-white rounded-b-xl shadow-sm border border-gray-200 border-t-0 p-6">
              {activeClient && (
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{activeClient.name}</h2>
                    <div className="flex items-center gap-3 mt-1">
                      {activeClient.fbAdAccountId && (
                        <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                          FB Ads Connected
                        </span>
                      )}
                      {activeClient.ghlLocationId && (
                        <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                          GHL Connected
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteClient(activeClient.id)}
                    className="px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Delete Client
                  </button>
                </div>
              )}

              {/* Share Link */}
              {activeClient && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-xs font-medium text-gray-600 mb-2">
                    Client Dashboard Link (share with client - no login required)
                  </p>
                  <ShareLinkButton shareToken={activeClient.shareToken} />
                </div>
              )}

              {/* Metrics */}
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : dashboardData ? (
                <DashboardView data={dashboardData} showHeader={false} />
              ) : (
                <p className="text-center text-gray-500 py-10">
                  No data yet. Click &quot;Sync Data&quot; to pull metrics from Facebook Ads and GHL.
                </p>
              )}
            </div>
          </>
        )}
      </main>

      <AddClientModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={() => fetchClients()}
      />
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DashboardStats } from '@/lib/types';

function StatCard({ label, value, icon, alert }: { label: string; value: string | number; icon: string; alert?: boolean }) {
  return (
    <div className={`p-6 rounded-xl border ${alert ? 'bg-red-900/20 border-red-800' : 'bg-gray-900 border-gray-800'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-400 text-sm">{label}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className={`text-3xl font-bold ${alert ? 'text-red-400' : 'text-white'}`}>{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-gray-400 animate-pulse">Loading dashboard...</div>;

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Dashboard</h2>
        <p className="text-gray-400 mt-1">Overview of your inventory</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Products" value={stats?.total_products ?? 0} icon="📦" />
        <StatCard label="Low Stock Alerts" value={stats?.low_stock_count ?? 0} icon="⚠️" alert={(stats?.low_stock_count ?? 0) > 0} />
        <StatCard label="Stock Value" value={`$${Number(stats?.total_stock_value ?? 0).toFixed(2)}`} icon="💰" />
        <StatCard label="Categories" value={stats?.categories_count ?? 0} icon="🗂️" />
      </div>
    </div>
  );
}

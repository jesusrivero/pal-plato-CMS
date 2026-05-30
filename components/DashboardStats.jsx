function StatCard({ title, value }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 w-56">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-2xl font-semibold mt-2">{value}</div>
    </div>
  );
}

export default function DashboardStats() {
  return (
    <div className="flex gap-4">
      <StatCard title="Total Tiendas" value={6} />
      <StatCard title="Tiendas Activas" value={6} />
      <StatCard title="Plan Gold" value={6} />
      <StatCard title="Usuarios Totales" value={5} />
    </div>
  );
}

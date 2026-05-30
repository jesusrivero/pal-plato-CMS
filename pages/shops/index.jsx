import React, { useEffect, useState } from "react";
import { Mail, PlusCircle, Edit } from "lucide-react";
import backend from "../../services/backend";

export default function ShopsPage() {
  const [shops, setShops] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [s, u] = await Promise.all([backend.fetchShops(), fetchUsers()]);
        setShops(s || []);
        setUsers(u || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function fetchUsers() {
    const base = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!base) return [];
    const res = await fetch(`${base}/api/users`);
    if (!res.ok) return [];
    return res.json();
  }

  function ownerEmailForShop(shopId) {
    const owner = users.find((u) => u.shopId === shopId && u.role === "owner");
    return owner ? owner.email : "-";
  }

  if (loading) return <div className="p-6">Cargando tiendas...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Gestión de Tiendas</h1>
        <button className="flex items-center gap-2 bg-brand px-3 py-2 text-white rounded">
          <PlusCircle size={16} /> Añadir tienda
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <table className="w-full table-auto text-left border-collapse">
          <thead>
            <tr className="border-t border-b">
              <th className="p-3">Tienda</th>
              <th className="p-3">Owner Email</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {shops.map((s) => (
              <tr key={s.id} className="border-b">
                <td className="p-3">
                  <div className="font-medium">{s.name}</div>
                  <div className="text-sm text-gray-500">{s.slug}</div>
                </td>
                <td className="p-3 flex items-center gap-2">
                  <Mail size={16} /> {ownerEmailForShop(s.id || s.slug)}
                </td>
                <td className="p-3">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">{s.state || "activo"}</span>
                </td>
                <td className="p-3">
                  <button className="flex items-center gap-2 text-sm text-gray-600">
                    <Edit size={14} /> Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

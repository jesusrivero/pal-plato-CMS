import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Mail,
  Edit,
  Eye,
  UserPlus,
  MoreVertical,
} from "lucide-react";
import backend from "../services/backend";

export default function TenantsList() {
  const [showModal, setShowModal] = useState(false);
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [shops, allUsers] = await Promise.all([
          backend.fetchShops(),
          fetchUsers(),
        ]);
        setList(Array.isArray(shops) ? shops : []);
        setUsers(Array.isArray(allUsers) ? allUsers : []);
      } catch (e) {
        console.error("Could not load tenants", e);
        setError(e.message || String(e));
      }
    }
    load();
  }, []);

  async function fetchUsers() {
    const base = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!base) return [];
    try {
      const res = await fetch(`${base}/api/users`);
      if (!res.ok) return [];
      return res.json();
    } catch (e) {
      console.warn("Could not load users", e);
      setError(e.message || String(e));
      return [];
    }
  }

  return (
    <div className="bg-white rounded-lg shadow p-4">
      {error && (
        <div className="mb-4">
          <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded">
            Error cargando datos: {error}
          </div>
        </div>
      )}
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold">Listado de Tiendas</h2>
        <div className="flex gap-2 items-center">
          <input
            className="border rounded px-3 py-2 text-sm text-gray-600"
            placeholder="Buscar instancia..."
          />
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-brand-soft text-brand rounded px-3 py-2 text-sm"
          >
            <PlusCircle size={16} /> Añadir tienda
          </button>
        </div>
      </div>
      <table className="w-full table-auto text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 text-sm text-gray-600">
            <th className="p-3">Tienda</th>
            <th className="p-3">ID / Slug</th>
            <th className="p-3">Owner (email)</th>
            <th className="p-3">Creada</th>
            <th className="p-3">Estado</th>
            <th className="p-3">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {list.map((t) => {
            const owner = users.find(
              (u) => u.shopId === (t.id || t.slug) && u.role === "owner",
            );
            const created = t.date
              ? new Date(Number(t.date)).toLocaleDateString()
              : "-";
            return (
              <tr key={t.id || t.slug} className="border-b hover:bg-gray-50">
                <td className="p-3">
                  <div className="font-medium">{t.name}</div>
                  <div className="text-sm text-gray-500">
                    {t.description || t.shortDescription || "-"}
                  </div>
                </td>
                <td className="p-3 text-sm text-gray-600">{t.slug || t.id}</td>
                <td className="p-3 text-sm text-gray-700 flex items-center gap-2">
                  <Mail size={16} /> {owner ? owner.email : "-"}
                </td>
                <td className="p-3 text-sm text-gray-600">{created}</td>
                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${t.state === "activo" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}
                  >
                    {t.state || "activo"}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <button
                      title="Ver tienda"
                      className="p-2 text-gray-600 hover:text-gray-900"
                      onClick={() => console.log("view", t.id || t.slug)}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      title="Agregar usuario"
                      className="p-2 text-gray-600 hover:text-gray-900"
                      onClick={() => console.log("add-user", t.id || t.slug)}
                    >
                      <UserPlus size={16} />
                    </button>
                    <button
                      title="Editar"
                      className="p-2 text-gray-600 hover:text-gray-900"
                      onClick={() => console.log("edit", t.id || t.slug)}
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      title="Más"
                      className="p-2 text-gray-600 hover:text-gray-900"
                      onClick={() => console.log("more", t.id || t.slug)}
                    >
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded p-6 w-96">
            <h3 className="font-semibold mb-4">Crear nueva tienda</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.target;
                const name = form.name.value;
                const slug = form.slug.value;
                const payload = { name, slug };
                const base = process.env.NEXT_PUBLIC_BACKEND_URL;
                let created = { name, slug };
                if (base) {
                  const res = await fetch(`${base}/api/shops`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                  });
                  if (res.ok) created = await res.json();
                }

                // If owner fields present, create owner user
                const ownerName = form.ownerName?.value;
                const ownerEmail = form.ownerEmail?.value;
                const ownerPassword = form.ownerPassword?.value;
                if (base && ownerEmail && ownerPassword) {
                  try {
                    await fetch(`${base}/api/users`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        name: ownerName,
                        email: ownerEmail,
                        password: ownerPassword,
                        shopId: created.id || created.slug || slug,
                        role: "owner",
                      }),
                    });
                  } catch (e) {
                    console.warn("Could not create owner user", e);
                  }
                }

                setList((prev) => [
                  {
                    name: created.name || name,
                    slug: created.slug || slug,
                    users: ownerEmail ? `1 / 10` : "0 / 10",
                    ownerEmail: ownerEmail || undefined,
                  },
                  ...prev,
                ]);
                setShowModal(false);
              }}
            >
              <div className="mb-3">
                <label className="block text-sm mb-1">Nombre</label>
                <input
                  name="name"
                  required
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <hr className="my-3" />
              <h4 className="font-medium mb-2">Datos del dueño</h4>
              <div className="mb-3">
                <label className="block text-sm mb-1">Nombre del dueño</label>
                <input
                  name="ownerName"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm mb-1">Email del dueño</label>
                <input
                  name="ownerEmail"
                  type="email"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm mb-1">Contraseña</label>
                <input
                  name="ownerPassword"
                  type="password"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm mb-1">Slug</label>
                <input
                  name="slug"
                  required
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-2"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-brand px-3 py-2 text-white rounded"
                >
                  Crear tienda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Mail,
  Edit,
  Eye,
  ToggleLeft, // <-- Cambiamos MoreVertical por ToggleLeft
} from "lucide-react";
import backend from "../services/backend";

export default function TenantsList() {
  const [showModal, setShowModal] = useState(false);
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);

  const [editingTenant, setEditingTenant] = useState(null);
  const [isViewOnly, setIsViewOnly] = useState(false);

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTenant(null);
    setIsViewOnly(false);
  };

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

  // --- NUEVA FUNCIÓN PARA ALTERNAR EL ESTADO DIRECTAMENTE ---
  const handleToggleStatus = async (tenant) => {
    const base = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!base) return;

    // Determinamos el nuevo estado opuesto
    const currentStatus = tenant.status || "Active";
    const newStatus =
      currentStatus === "Active" || currentStatus === "activo"
        ? "Inactive"
        : "Active";

    try {
      // 1. Petición PUT al backend para actualizar solo el estado
      const res = await fetch(`${base}/api/shops`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: tenant.id,
          name: tenant.name, // Pasamos los datos requeridos por tu API
          slug: tenant.slug,
          status: newStatus,
        }),
      });

      if (!res.ok)
        throw new Error("No se pudo actualizar el estado en el servidor");

      // 2. Actualización optimista en el estado de React
      setList((prev) =>
        prev.map((item) =>
          item.id === tenant.id ? { ...item, status: newStatus } : item,
        ),
      );
    } catch (err) {
      console.error("Error al cambiar el estado de la tienda", err);
      alert("No se pudo cambiar el estado de la tienda.");
    }
  };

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
            onClick={() => {
              setEditingTenant(null);
              setIsViewOnly(false);
              setShowModal(true);
            }}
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
              (u) => u.businessId === t.id && u.rol === "owner",
            );
            const created = t.date
              ? new Date(Number(t.date)).toLocaleDateString()
              : "-";

            const isActive = t.status === "Active" || t.status === "activo";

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
                    className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
                      isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800" // Cambiado a rojo para Inactivo
                    }`}
                  >
                    {t.status || "Activo"}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <button
                      title="Ver tienda"
                      className="p-2 text-gray-600 hover:text-gray-900"
                      onClick={() => {
                        const owner = users.find(
                          (u) => u.businessId === t.id && u.rol === "owner",
                        );
                        setEditingTenant({
                          ...t,
                          ownerName: owner ? owner.name : "",
                          ownerEmail: owner ? owner.email : "",
                          ownerUid: owner ? owner.uid : null,
                        });
                        setIsViewOnly(true);
                        setShowModal(true);
                      }}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      title="Editar"
                      className="p-2 text-gray-600 hover:text-gray-900"
                      onClick={() => {
                        const owner = users.find(
                          (u) => u.businessId === t.id && u.rol === "owner",
                        );
                        setEditingTenant({
                          ...t,
                          ownerName: owner ? owner.name : "",
                          ownerEmail: owner ? owner.email : "",
                          ownerUid: owner ? owner.uid : null,
                        });
                        setIsViewOnly(false);
                        setShowModal(true);
                      }}
                    >
                      <Edit size={16} />
                    </button>

                    {/* BOTÓN CAMBIADO: Intercambia el estado directamente al hacer clic */}
                    <button
                      title={isActive ? "Desactivar tienda" : "Activar tienda"}
                      className={`p-2 rounded transition-colors ${
                        isActive
                          ? "text-amber-600 hover:text-amber-900 hover:bg-amber-50"
                          : "text-green-600 hover:text-green-900 hover:bg-green-50"
                      }`}
                      onClick={() => handleToggleStatus(t)}
                    >
                      <ToggleLeft
                        size={18}
                        className={
                          isActive
                            ? "rotate-180 transform text-green-600"
                            : "text-gray-400"
                        }
                      />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded p-6 w-96 max-h-[90vh] overflow-y-auto shadow-xl">
            <h3 className="font-semibold mb-4 text-gray-800">
              {isViewOnly
                ? "Detalles de la tienda"
                : editingTenant
                  ? "Editar tienda"
                  : "Crear nueva tienda"}
            </h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (isViewOnly) return;

                const form = e.target;
                const name = form.name.value;
                const slug = form.slug.value;
                const status = form.status?.value || "Active";
                const base = process.env.NEXT_PUBLIC_BACKEND_URL;

                if (!base) return;

                try {
                  if (editingTenant) {
                    // --- MODO EDICIÓN (PUT) ---
                    const resShop = await fetch(`${base}/api/shops`, {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        id: editingTenant.id,
                        name,
                        slug,
                        status,
                      }),
                    });
                    await resShop.json();

                    const ownerEmail = form.ownerEmail.value;
                    const ownerName = form.ownerName.value;
                    if (editingTenant.ownerUid && ownerEmail) {
                      await fetch(`${base}/api/users`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          uid: editingTenant.ownerUid,
                          name: ownerName,
                          email: ownerEmail,
                        }),
                      });
                    }

                    setList((prev) =>
                      prev.map((item) =>
                        item.id === editingTenant.id
                          ? { ...item, name, slug, status }
                          : item,
                      ),
                    );

                    if (editingTenant.ownerUid) {
                      setUsers((prev) =>
                        prev.map((u) =>
                          u.uid === editingTenant.ownerUid
                            ? { ...u, name: ownerName, email: ownerEmail }
                            : u,
                        ),
                      );
                    }
                  } else {
                    // --- MODO CREACIÓN (POST) ---
                    const res = await fetch(`${base}/api/shops`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name, slug }),
                    });
                    let created = await res.json();

                    const ownerName = form.ownerName.value;
                    const ownerEmail = form.ownerEmail.value;
                    const ownerPassword = form.ownerPassword.value;

                    if (ownerEmail && ownerPassword) {
                      const resUser = await fetch(`${base}/api/users`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          name: ownerName,
                          email: ownerEmail,
                          password: ownerPassword,
                          businessId: created.id || slug,
                          rol: "owner",
                        }),
                      });
                      const userData = await resUser.json();
                      if (userData.success) {
                        setUsers((prev) => [userData.user, ...prev]);
                      }
                    }

                    setList((prev) => [created, ...prev]);
                  }

                  handleCloseModal();
                } catch (err) {
                  console.error("Error procesando la tienda", err);
                  setError("Error al procesar la solicitud.");
                }
              }}
            >
              <div className="mb-3">
                <label className="block text-sm mb-1 text-gray-600">
                  Nombre de la Tienda
                </label>
                <input
                  name="name"
                  required
                  disabled={isViewOnly}
                  defaultValue={editingTenant ? editingTenant.name : ""}
                  className="w-full border rounded px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-500 disabled:border-gray-200"
                />
              </div>

              <div className="mb-3">
                <label className="block text-sm mb-1 text-gray-600">Slug</label>
                <input
                  name="slug"
                  required
                  disabled={isViewOnly}
                  defaultValue={editingTenant ? editingTenant.slug : ""}
                  className="w-full border rounded px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-500 disabled:border-gray-200"
                />
              </div>

              {(editingTenant || isViewOnly) && (
                <div className="mb-3">
                  <label className="block text-sm mb-1 text-gray-600">
                    Estado
                  </label>
                  <select
                    name="status"
                    disabled={isViewOnly}
                    defaultValue={editingTenant.status || "Active"}
                    className="w-full border rounded px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-500 disabled:border-gray-200"
                  >
                    <option value="Active">Activo</option>
                    <option value="Inactive">Inactivo</option>
                  </select>
                </div>
              )}

              <hr className="my-4 border-gray-100" />
              <h4 className="font-medium mb-2 text-sm text-gray-700">
                Datos del dueño
              </h4>

              <div className="mb-3">
                <label className="block text-sm mb-1 text-gray-600">
                  Nombre del dueño
                </label>
                <input
                  name="ownerName"
                  disabled={isViewOnly}
                  defaultValue={editingTenant ? editingTenant.ownerName : ""}
                  className="w-full border rounded px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-500 disabled:border-gray-200"
                />
              </div>

              <div className="mb-3">
                <label className="block text-sm mb-1 text-gray-600">
                  Email del dueño
                </label>
                <input
                  name="ownerEmail"
                  type="email"
                  disabled={isViewOnly}
                  defaultValue={editingTenant ? editingTenant.ownerEmail : ""}
                  className="w-full border rounded px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-500 disabled:border-gray-200"
                />
              </div>

              {!editingTenant && !isViewOnly && (
                <div className="mb-3">
                  <label className="block text-sm mb-1 text-gray-600">
                    Contraseña
                  </label>
                  <input
                    name="ownerPassword"
                    type="password"
                    required={!editingTenant}
                    className="w-full border rounded px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900"
                >
                  {isViewOnly ? "Cerrar" : "Cancelar"}
                </button>
                {!isViewOnly && (
                  <button
                    type="submit"
                    className="bg-brand px-4 py-2 text-white rounded text-sm font-medium hover:bg-brand/90 transition-colors"
                  >
                    {editingTenant ? "Guardar Cambios" : "Crear tienda"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

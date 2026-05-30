const BASE = process.env.NEXT_PUBLIC_BACKEND_URL || "";

function ensureBase() {
  if (!BASE) throw new Error("NEXT_PUBLIC_BACKEND_URL not set");
}

export async function fetchShops() {
  ensureBase();
  const res = await fetch(`${BASE}/api/shops`);
  if (!res.ok) throw new Error("Failed to fetch shops");
  return res.json();
}

export async function createShop(payload) {
  ensureBase();
  const res = await fetch(`${BASE}/api/shops`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create shop");
  return res.json();
}

export async function createUserForShop(payload) {
  // payload: {name,email,password,shopId,role}
  ensureBase();
  const res = await fetch(`${BASE}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create user");
  return res.json();
}

export async function fetchShopOwners() {
  ensureBase();
  const res = await fetch(`${BASE}/api/shops/owners`);
  if (!res.ok) throw new Error("Failed to fetch shop owners");
  return res.json();
}

export default {
  fetchShops,
  createShop,
  createUserForShop,
  fetchShopOwners,
};

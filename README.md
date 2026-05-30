# pal-plato-cms

Scaffold inicial para CMS (Next.js + Tailwind + Supabase). Uso de JSX (JavaScript).

Rápido inicio (npm):

1. Si existe `node_modules` y quieres reinstalar con `npm`, elimina la carpeta y el lockfile:

```bash
rm -rf node_modules
rm -f pnpm-lock.yaml
```

2. Instala dependencias con `npm`:

```bash
npm install
```

3. Crea un `.env.local` copiando `.env.example` y reemplaza las variables con las de Supabase y `NEXT_PUBLIC_BACKEND_URL`.

4. Ejecuta en modo desarrollo:

```bash
npm run dev
```

Archivos clave:

- `pages/` - rutas Next.js
- `components/` - UI components (Layout, DashboardStats, TenantsList)
- `lib/supabaseClient.js` - cliente Supabase
- `services/api.js` - wrapper frontend para llamar al backend separado
- `services/api.js` - wrapper frontend para llamar al backend separado
- `services/backend.js` - helper para llamadas CRUD a endpoints de tiendas/usuarios en el backend

Configuración local vs producción
- Local: copia `.env.example` a `.env.local` y ajusta las variables. Asegúrate que `NEXT_PUBLIC_BACKEND_URL` apunte a tu backend local, por ejemplo `http://localhost:3001`.
- Producción: define `NEXT_PUBLIC_BACKEND_URL` en el entorno de hosting (Vercel, Netlify, etc.) apuntando al URL público del backend.

Backend (separado):

- El frontend llamará a `NEXT_PUBLIC_BACKEND_URL` (por ejemplo `https://api.example.com`).
- En el repo de backend deberás implementar endpoints REST:
  - `GET /tenants` -> lista de tiendas
  - `POST /tenants` -> crear tienda (retorna objeto creado)
  - `POST /tenants/:tenantId/users` -> crear usuario administrador para la tienda
- Si prefieres que el frontend lea Firebase directamente, proporciona el `firebaseConfig` (apiKey, authDomain, projectId, etc.) y lo integro.

Tareas recomendadas para el backend (separado):

1. Implementar una API usando Firebase Admin SDK (Node.js) que exponga los endpoints anteriores.
2. Asegurar autenticación/roles para que sólo el CMS pueda crear tiendas/usuarios.
3. Proveer la `NEXT_PUBLIC_BACKEND_URL` en el `.env.local` del frontend.

- `styles/globals.css` - estilos Tailwind

Si quieres, instalo dependencias y configuro Supabase en el repo ahora.

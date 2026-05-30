import Layout from "../components/Layout";
import DashboardStats from "../components/DashboardStats";
import TenantsList from "../components/TenantsList";

export default function Home() {
  return (
    <Layout>
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
          Gestión de Tenants
        </h1>
        <p className="text-gray-600 mb-6">
          Panel de control centralizado para la administración de instancias y
          comercios.
        </p>
        <DashboardStats />
        <div className="mt-8">
          <TenantsList />
        </div>
      </div>
    </Layout>
  );
}
